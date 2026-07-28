import * as LocalAuthentication from 'expo-local-authentication';

/**
 * ═══════════════════════════════════════════════════════════════════════════
 * DEVICE LOCK
 * ═══════════════════════════════════════════════════════════════════════════
 *
 * The only place `expo-local-authentication` is touched, kept as a thin
 * adapter for the same reason the notification service is.
 *
 * ── What this actually protects, and what it does not ─────────────────────
 *
 * This gates the **UI**, not the data. The store is AsyncStorage, which is
 * plain on a rooted or jailbroken device regardless of what this returns. That
 * is worth being precise about, because "biometric lock" invites the reading
 * "my data is encrypted", and it is not: the honest promise is that someone
 * who picks up an unlocked phone cannot read your cycle history, which is the
 * realistic threat for this app. Encryption at rest is a separate piece of
 * work and is not what this switch does.
 *
 * The Settings copy says exactly that rather than implying more.
 *
 * ── Falling back to the passcode is deliberate ────────────────────────────
 *
 * `disableDeviceFallback: false` means a failed or unavailable biometric drops
 * to the device PIN rather than locking the user out. A health app that can
 * strand someone out of their own records because a wet thumb failed twice is
 * worse than one that accepts a passcode.
 */

export interface LockCapability {
  /** The hardware exists. */
  hasHardware: boolean;
  /** A fingerprint/face is actually enrolled — hardware alone is not enough. */
  isEnrolled: boolean;
  /** True only when the lock can genuinely be offered. */
  available: boolean;
  /** For copy: "Face ID", "fingerprint", or a neutral fallback. */
  label: string;
}

export async function lockCapability(): Promise<LockCapability> {
  try {
    const [hasHardware, isEnrolled, types] = await Promise.all([
      LocalAuthentication.hasHardwareAsync(),
      LocalAuthentication.isEnrolledAsync(),
      LocalAuthentication.supportedAuthenticationTypesAsync(),
    ]);

    // Named per what the device actually offers. "Use biometrics" is jargon;
    // people know whether their phone uses their face or their thumb.
    const label = types.includes(LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION)
      ? 'Face ID'
      : types.includes(LocalAuthentication.AuthenticationType.FINGERPRINT)
        ? 'Fingerprint'
        : 'Device lock';

    return { hasHardware, isEnrolled, available: hasHardware && isEnrolled, label };
  } catch {
    // Any failure here means "cannot offer it", never "let them in".
    return { hasHardware: false, isEnrolled: false, available: false, label: 'Device lock' };
  }
}

/**
 * Prompt for identity. Returns true only on a genuine success.
 *
 * A thrown error resolves to **false**: an adapter that let an exception
 * bubble into a truthy path would turn a crash into an unlock, which is the
 * one failure mode a lock is not allowed to have.
 */
export async function authenticate(reason = 'Unlock Mensia'): Promise<boolean> {
  try {
    const res = await LocalAuthentication.authenticateAsync({
      promptMessage: reason,
      disableDeviceFallback: false,
      cancelLabel: 'Cancel',
    });
    return res.success === true;
  } catch {
    return false;
  }
}
