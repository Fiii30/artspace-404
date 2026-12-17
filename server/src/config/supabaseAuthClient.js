import { createClient } from "@supabase/supabase-js";
import "dotenv/config";

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_PUBLISHABLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  throw new Error(
    "SUPABASE_URL atau SUPABASE_PUBLISHABLE_KEY belum diisi di .env",
  );
}

// Klien ini khusus untuk login pengguna.
export const supabaseAuth = createClient(supabaseUrl, supabaseKey);
