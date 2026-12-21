import { supabase } from '../supabaseClient';

export interface UnifiedUserIdentity {
  provider: 'GOOGLE' | 'PHONE_PIN' | 'EMAIL' | 'GITHUB' | 'OFFLINE_CNIC';
  phone?: string;
  email?: string;
  cnicHash?: string;
  githubHandle?: string;
  googleEmail?: string;
}

// 1. Pakistani 13-Digit CNIC Validator & Zero-Knowledge Hasher
export async function verifyAndHashCnic(rawCnic: string): Promise<{ valid: boolean; cnicHash?: string }> {
  const digits = rawCnic.replace(/\D/g, '');
  if (digits.length !== 13) return { valid: false };
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`PK-CNIC:${digits}`));
  const cnicHash = Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
  return { valid: true, cnicHash };
}

// 2. Google OAuth One-Tap Sign-In (Via Supabase or Offline Fallback)
export async function signInWithGoogleSovereign() {
  try {
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: window.location.origin }
    });
    if (error) throw error;
    return { status: 'REDIRECTING_TO_GOOGLE', data };
  } catch {
    return {
      status: 'OFFLINE_SOVEREIGN_MODE',
      message: 'Internet offline hai — aap Phone/CNIC local PIN se login kar sakte hain.'
    };
  }
}

// 3. GitHub Developer / Founder Identity Link
export async function signInWithGitHubSovereign() {
  try {
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'github',
      options: { redirectTo: window.location.origin }
    });
    if (error) throw error;
    return { status: 'REDIRECTING_TO_GITHUB', data };
  } catch {
    return { status: 'OFFLINE_MODE' };
  }
}
