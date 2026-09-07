// Cliente Supabase da Cruzadinha Tech
// Esta é uma publishable key. NUNCA coloque service_role/secret no frontend.
const SUPABASE_URL = "https://bmgyyqfjhtfoeznrlhbz.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_N43Bg5GjIrJhXfTyzomtnw_n3rOiXSO";

export const supabase = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_PUBLISHABLE_KEY,
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true
    }
  }
);
