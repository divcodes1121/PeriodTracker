import { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { BlurView } from 'expo-blur';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { useTheme } from '../theme/useTheme';
import Icon, { IconName } from '../components/Icon';
import { MOTION, SPACE, RADIUS, SHADOW, SHADOW_DARK } from '../theme/tokens';

// Screens
import HomeScreen from '../screens/HomeScreen';
import CalendarScreen from '../screens/CalendarScreen';
import AnalyticsScreen from '../screens/AnalyticsScreen';
import SettingsScreen from '../screens/SettingsScreen';
import MoodTrackerScreen from '../screens/MoodTrackerScreen';
import SymptomLoggerScreen from '../screens/SymptomLoggerScreen';
import PeriodLoggerScreen from '../screens/PeriodLoggerScreen';
import PrivacyPolicyScreen from '../screens/PrivacyPolicyScreen';
import ProfileScreen from '../screens/ProfileScreen';
import AIInsightsScreen from '../screens/AIInsightsScreen';
import OnboardingScreen from '../screens/OnboardingScreen';
import ResetScreen from '../screens/ResetScreen';
import TodaysCareScreen from '../screens/TodaysCareScreen';
import EscapePlayerScreen from '../screens/EscapePlayerScreen';

import { COLORS, GLASS } from '../constants';

/**
 * Fixed, because the bar floats clear of the safe-area inset rather than
 * absorbing it. Tall enough for a 44pt disc plus breathing room.
 */
const TAB_BAR_HEIGHT = 68;

const TAB_ICON: Record<string, IconName> = {
  Home: 'home',
  Calendar: 'calendar',
  Analytics: 'chart',
  Settings: 'settings',
};

/**
 * Tab icon, in the filled-disc active state every reference kit uses.
 *
 * The disc is what carries selection now. That matters beyond style: a filled
 * shape behind the glyph is legible in greyscale and to a colour-blind reader,
 * where a tint swap on a stroke icon is not — the same reasoning that put
 * phase identity onto silhouettes rather than hues. Colour and the thicker
 * stroke stay as reinforcement.
 *
 * The disc scales in from the centre rather than fading, so switching tabs
 * reads as the indicator *moving* to the new tab rather than two independent
 * cross-fades.
 */
function TabIcon({ route, focused, color }: { route: string; focused: boolean; color: string }) {
  const { colors: c } = useTheme();
  const active = useSharedValue(focused ? 1 : 0);

  useEffect(() => {
    active.value = withSpring(focused ? 1 : 0, MOTION.spring);
  }, [focused, active]);

  const disc = useAnimatedStyle(() => ({
    opacity: active.value,
    transform: [{ scale: 0.6 + active.value * 0.4 }],
  }));

  const glyph = useAnimatedStyle(() => ({
    transform: [{ scale: 1 + active.value * 0.04 }],
  }));

  return (
    <Animated.View style={styles.tabItem}>
      <Animated.View style={[styles.tabDisc, { backgroundColor: COLORS.primaryDark }, disc]} />
      <Animated.View style={glyph}>
        <Icon
          name={TAB_ICON[route] ?? 'home'}
          size={22}
          color={focused ? c.onAccent : color}
          weight={focused ? 1.2 : 1}
        />
      </Animated.View>
    </Animated.View>
  );
}

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const screenOptions = {
  headerShown: false,
  cardStyle: { backgroundColor: COLORS.background },
};

function HomeStack() {
  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen name="HomeScreen" component={HomeScreen} />
      <Stack.Screen name="PeriodLogger" component={PeriodLoggerScreen} />
      <Stack.Screen name="SymptomLogger" component={SymptomLoggerScreen} />
      <Stack.Screen name="MoodTracker" component={MoodTrackerScreen} />
      <Stack.Screen name="Reset" component={ResetScreen} />
      <Stack.Screen name="TodaysCare" component={TodaysCareScreen} />
      <Stack.Screen name="Calendar" component={CalendarScreen} />
      <Stack.Screen name="Analytics" component={AnalyticsScreen} />
      <Stack.Screen name="AIInsights" component={AIInsightsScreen} />
    </Stack.Navigator>
  );
}

function CalendarStack() {
  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen name="CalendarScreen" component={CalendarScreen} />
    </Stack.Navigator>
  );
}

function AnalyticsStack() {
  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen name="AnalyticsScreen" component={AnalyticsScreen} />
    </Stack.Navigator>
  );
}

function SettingsStack() {
  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen name="SettingsScreen" component={SettingsScreen} />
      {/* Both reached only from Settings, so they live in its stack rather
          than the root — the back gesture should return you to where you
          pressed, and the tab bar should stay put while you read a policy. */}
      <Stack.Screen name="Profile" component={ProfileScreen} />
      <Stack.Screen name="PrivacyPolicy" component={PrivacyPolicyScreen} />
    </Stack.Navigator>
  );
}

function MainTabs() {
  const { colors, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <Tab.Navigator
      screenOptions={({ route }: any) => ({
        headerShown: false,
        tabBarIcon: ({ focused, color }: any) => (
          <TabIcon route={route.name} focused={focused} color={color} />
        ),
        tabBarActiveTintColor: COLORS.primaryDark,
        tabBarInactiveTintColor: colors.textTertiary,
        // Icons only, as in the reference kits. Safe here for two reasons: the
        // filled disc states the selection without relying on a colour swap,
        // and these four destinations use the most conventional glyphs there
        // are. The route `title` below still feeds the accessibility label, so
        // a screen reader announces "Calendar, tab, 2 of 4" exactly as before.
        tabBarShowLabel: false,
        tabBarAccessibilityLabel: route.name,
        // ── The floating pill ────────────────────────────────────────────
        //
        // Detached from the screen edge, as in every reference kit. This also
        // fixes the original device bug more directly than the old edge-to-edge
        // bar did: that one had to *grow* by `insets.bottom` so the Android
        // gesture pill did not swallow its lower half. A floating bar simply
        // sits above the inset, so its height is a constant and the system
        // chrome is somewhere else entirely.
        tabBarStyle: {
          position: 'absolute',
          left: SPACE.lg,
          right: SPACE.lg,
          bottom: insets.bottom + SPACE.sm,
          height: TAB_BAR_HEIGHT,
          // Symmetric, so the 44pt disc sits optically centred in the pill.
          // With a top-only pad the discs rode high and the bar looked like it
          // had a heavy bottom edge.
          paddingTop: (TAB_BAR_HEIGHT - 44) / 2,
          paddingBottom: (TAB_BAR_HEIGHT - 44) / 2,
          borderTopWidth: 0,
          backgroundColor: 'transparent',
          borderRadius: RADIUS.pill,
          elevation: 0,
          ...(isDark ? SHADOW_DARK.lg : SHADOW.lg),
        },
        // The one place glass earns its keep: content scrolls under the bar.
        // `overflow: hidden` is load-bearing — without it the blur renders as a
        // rectangle behind the rounded bar and the corners read as clipped.
        tabBarBackground: () => (
          <BlurView
            intensity={GLASS.intensity}
            tint={colors.blurTint}
            style={[
              StyleSheet.absoluteFill,
              {
                backgroundColor: colors.tabBarBg,
                borderRadius: RADIUS.pill,
                overflow: 'hidden',
              },
            ]}
          />
        ),
      })}
    >
      <Tab.Screen name="Home" component={HomeStack} options={{ title: 'Home' }} />
      <Tab.Screen name="Calendar" component={CalendarStack} options={{ title: 'Calendar' }} />
      <Tab.Screen name="Analytics" component={AnalyticsStack} options={{ title: 'Analytics' }} />
      <Tab.Screen name="Settings" component={SettingsStack} options={{ title: 'Settings' }} />
    </Tab.Navigator>
  );
}


export function RootNavigator({ showOnboarding }: { showOnboarding: boolean }) {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {showOnboarding ? (
        <Stack.Screen name="Onboarding" component={OnboardingScreen} />
      ) : (
        <Stack.Group>
          <Stack.Screen name="MainTabs" component={MainTabs} />
          {/* Root-level so the escape covers the tab bar — full immersion. */}
          <Stack.Screen
            name="EscapePlayer"
            component={EscapePlayerScreen}
            options={{ animation: 'fade' }}
          />
        </Stack.Group>
      )}
    </Stack.Navigator>
  );
}

const styles = StyleSheet.create({
  // The item box is square so the disc is a true circle regardless of how
  // react-navigation distributes the row's width between four tabs.
  tabItem: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  tabDisc: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, borderRadius: 22 },
});

export default RootNavigator;
