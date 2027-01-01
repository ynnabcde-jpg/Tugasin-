import { Capacitor, registerPlugin } from '@capacitor/core';

interface TugasinAuthBridgePlugin {
  signInWithGoogle(options: { webClientId: string }): Promise<{ idToken: string; email?: string; name?: string }>;
}

const AuthBridge = registerPlugin<TugasinAuthBridgePlugin>('TugasinAuthBridge');

export function resolveGoogleWebClientId(): string {
  const envVal = (import.meta.env.VITE_GOOGLE_WEB_CLIENT_ID as string | undefined) || '';
  return envVal.trim().replace(/^https?:\/\//i, '').replace(/\/+$/, '');
}

export async function signInWithNativeGoogle(): Promise<{ idToken: string }> {
  if (!Capacitor.isNativePlatform() || Capacitor.getPlatform() !== 'android') {
    throw new Error('Native Google Sign-In hanya tersedia di aplikasi Android.');
  }
  const webClientId = resolveGoogleWebClientId();
  if (!webClientId) {
    throw new Error('VITE_GOOGLE_WEB_CLIENT_ID belum diatur untuk login Google native di APK.');
  }
  const res = await AuthBridge.signInWithGoogle({ webClientId });
  if (!res?.idToken) {
    throw new Error('Google tidak mengembalikan idToken.');
  }
  return { idToken: res.idToken };
}
