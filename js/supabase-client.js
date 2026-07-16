import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.1/+esm';

const cfg = window.HEMOCARE_CONFIG;
if (!cfg?.supabaseUrl || !cfg?.supabaseAnonKey) {
  console.error('Missing HEMOCARE_CONFIG. Copy js/config.example.js to js/config.js');
}

export const supabase = createClient(cfg.supabaseUrl, cfg.supabaseAnonKey);
