import { supabase } from '../supabaseClient';

export async function syncEncryptedVaultToSupabase(merchantId: string, encryptedEnvelope: unknown) {
  try {
    const { data, error } = await supabase
      .from('bolmizan_sovereign_vaults')
      .upsert(
        {
          merchant_id: merchantId,
          encrypted_payload: encryptedEnvelope,
          updated_at: new Date().toISOString()
        },
        { onConflict: 'merchant_id' }
      );
    if (error) throw error;
    return { synced: true, provider: 'SUPABASE_POSTGRES', data };
  } catch (err) {
    return {
      synced: false,
      provider: 'LOCAL_TRIPLE_MIRROR_FALLBACK',
      reason: err instanceof Error ? err.message : 'Offline or Supabase env keys not set yet'
    };
  }
}
