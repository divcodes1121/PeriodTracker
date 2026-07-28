import type { LockCapability } from './security';

/**
 * Web stand-in for the device lock.
 *
 * There is no browser equivalent of a platform biometric prompt that is worth
 * pretending about — WebAuthn exists but is an account-bound credential
 * ceremony, not a local screen lock, and this app has no account.
 *
 * So the capability reports **unavailable**, which is what keeps the Settings
 * row honest: it shows as unsupported on this platform rather than offering a
 * switch that would guard nothing. The same reasoning as the notification
 * shim returning `false` for permission.
 */

export async function lockCapability(): Promise<LockCapability> {
  return { hasHardware: false, isEnrolled: false, available: false, label: 'Device lock' };
}

/**
 * Returns **true**, and that is deliberate rather than an oversight.
 *
 * This is only ever called when the lock is already enabled, which on web
 * cannot happen — `lockCapability()` above refuses to offer it. If some future
 * path does reach here, letting the user into their own local data on their
 * own machine is the right failure: the alternative is a browser preview that
 * bricks itself behind a prompt that can never be satisfied.
 */
export async function authenticate(): Promise<boolean> {
  return true;
}
