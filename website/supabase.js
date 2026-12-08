import { createClient } from
    "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

const SUPABASE_URL =
    "https://rfvdfvdjvsfypiinwqdt.supabase.co";

const SUPABASE_ANON_KEY =
    "sb_publishable_Iq_eDu038SbC0VeLUQmHZA_oKp43SMH";

export const supabase = createClient(
    SUPABASE_URL,
    SUPABASE_ANON_KEY,
    {
        auth: {
            autoRefreshToken: true,
            persistSession: true,
            detectSessionInUrl: true
        }
    }
);