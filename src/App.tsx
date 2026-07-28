import { useCallback, useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import { AppState } from 'react-native';
import { authenticate } from './services/security';
import LockScreen from './components/LockScreen';
import RateSheet from './components/RateSheet';
import { shouldAskForRating } from './utils/rating';
import { isPeriodDay } from './care/period';
import { STORE_URL, FEEDBACK_URL } from './constants';
import { useAppStore } from './store/appStore';
import { RootNavigator } from './navigation/RootNavigator';
import { navigationRef } from './navigation/navRef';
import { useNavHistory } from './navigation/useNavHistory';
import NavControls from './components/NavControls';
import SplashBloom from './components/SplashBloom';
import { useTheme } from './theme/useTheme';
import { COLORS } from './constants';
import { FONTS, FONT_ASSETS } from './theme/tokens';

export default function App() {
  const {
    showOnboarding,
    user,
    hasHydrated,
    biometricLock,
    periodEntries,
    symptomLogs,
    moodEntries,
    ratingAsked,
    markRatingAsked,
  } = useAppStore();
  const { colors, isDark } = useTheme();
  const recordHistory = useNavHistory((s) => s.record);
  const [introDone, setIntroDone] = useState(false);
  // `error` is destructured on purpose: useFonts never resolves `loaded` if a
  // face fails, so gating on `loaded` alone would hang the splash forever on a
  // corrupt asset. Falling through on error gives system-font text, which is
  // ugly but usable — an app that never opens is not.
  const [fontsLoaded, fontError] = useFonts(FONT_ASSETS);

  /**
   * The splash gate has three conditions, and all of them matter.
   *
   *   hasHydrated  the persisted store has finished loading from disk. Without
   *                this, a returning user gets a flash of onboarding.
   *   introDone    the bloom has finished opening.
   *   fontsReady   Playfair and Poppins are registered.
   *
   * Requiring hydration *and* the intro is deliberate. Hydration usually wins
   * the race, and dismissing the splash the instant it lands would cut the
   * flower off mid-open — a half-finished animation reads as a glitch, where a
   * completed one reads as an intro. The extra few hundred milliseconds buy the
   * whole first impression. If hydration is the slower of the two, the bloom
   * simply rests open until it arrives.
   *
   * Fonts joined the gate when the faces stopped being system ones. An
   * unregistered family silently renders in the platform default, so without
   * this every launch would show a frame or two of the app in Helvetica and
   * then reflow as Playfair arrived — and a reflow on first paint reads as a
   * bug, not as loading.
   */
  /**
   * The device lock.
   *
   * `locked` starts true and is only lowered by a successful prompt, so the
   * failure mode of every path through here — hydration racing, a thrown
   * native error, the effect not running — is *stays locked*. A lock whose
   * default is open is not a lock.
   *
   * It re-arms when the app is backgrounded rather than only at cold start.
   * Cold-start-only is the common mistake and it protects almost nothing:
   * phones are handed over unlocked and apps sit in the switcher for days.
   */
  const [locked, setLocked] = useState(true);

  const unlock = useCallback(async () => {
    const ok = await authenticate('Unlock Mensia');
    if (ok) setLocked(false);
    return ok;
  }, []);

  useEffect(() => {
    if (!biometricLock) {
      setLocked(false);
      return;
    }
    const sub = AppState.addEventListener('change', (next) => {
      if (next === 'background') setLocked(true);
    });
    return () => sub.remove();
  }, [biometricLock]);

  // Prompt once, as soon as everything else is ready to be covered up.
  useEffect(() => {
    if (biometricLock && locked && hasHydrated) unlock();
  }, [biometricLock, locked, hasHydrated, unlock]);

  /**
   * The rating prompt lives at the root, beside NavControls, and not inside a
   * screen.
   *
   * It was first placed in Home's tree and never appeared: `Screen` renders its
   * children inside a ScrollView, so `absoluteFill` resolved against the
   * scrolling *content* rather than the viewport and the sheet ended up
   * somewhere off in the scroll extent. Floating chrome has to be a sibling of
   * the navigator — which is exactly why NavControls already is.
   *
   * See `utils/rating` for the gate. The short version: never on a period day,
   * never on a first run, and never twice.
   */
  const askRating =
    !!user &&
    !showOnboarding &&
    shouldAskForRating({
      installedAt: user.createdAt,
      logCount: periodEntries.length + symptomLogs.length + moodEntries.length,
      alreadyAsked: ratingAsked,
      onPeriodDay: isPeriodDay(new Date(), periodEntries),
      havingHardDay: false,
    });

  const fontsReady = fontsLoaded || !!fontError;
  if (!hasHydrated || !introDone || !fontsReady) {
    // `markOnly` until the faces land, so the wordmark is never painted in the
    // fallback and then re-painted in Playfair. The flower carries the splash
    // alone in the meantime, which is what it was drawn to do — and since the
    // assets are bundled rather than fetched, this branch is usually over
    // before the word's 420ms entrance would have started anyway.
    return <SplashBloom markOnly={!fontsReady} onDone={() => setIntroDone(true)} />;
  }

  // After the splash, before the app. Rendering the navigator behind a modal
  // would leave the content in the app switcher's snapshot, which is exactly
  // what someone turning this on is trying to avoid.
  if (biometricLock && locked) {
    return <LockScreen onUnlock={unlock} />;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <NavigationContainer
          ref={navigationRef}
          onReady={() => recordHistory(navigationRef.getRootState())}
          onStateChange={(state) => recordHistory(state)}
          // Derived from the active palette rather than hardcoded light, so the
          // nav container's own chrome (and its default scene background) match
          // the theme instead of flashing white in dark mode.
          theme={{
            dark: isDark,
            colors: {
              primary: COLORS.primary,
              background: colors.bg,
              card: colors.card,
              text: colors.text,
              border: colors.separator,
              notification: COLORS.error,
            },
            // One face per slot rather than `FONT` six times. Bundled families
            // carry their own weight, so handing the regular face to `bold`
            // would leave react-navigation to synthesise it.
            fonts: {
              regular: { fontFamily: FONTS.regular },
              medium: { fontFamily: FONTS.medium },
              bold: { fontFamily: FONTS.bold },
              heavy: { fontFamily: FONTS.bold },
              thin: { fontFamily: FONTS.regular },
              light: { fontFamily: FONTS.regular },
            },
          } as any}
        >
          <RootNavigator showOnboarding={showOnboarding || !user} />
        </NavigationContainer>
        {!showOnboarding && user && <NavControls />}
        <RateSheet
          visible={askRating}
          onDismiss={markRatingAsked}
          storeUrl={STORE_URL}
          feedbackUrl={FEEDBACK_URL}
        />
        <StatusBar style={isDark ? 'light' : 'dark'} />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
