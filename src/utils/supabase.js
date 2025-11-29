/**
 * Supabase client initialization
 * 
 * For server-side operations (cron jobs, admin), use service role key
 * For client-side operations, use anon key
 */

import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL;
// Use service role key for server-side operations (bypasses RLS)
// Fall back to SUPABASE_KEY if SUPABASE_SERVICE_ROLE_KEY is not set
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_PUBLISHABLE_DEFAULT_KEY;

if (!supabaseUrl || !supabaseKey) {
  throw new Error(
    'Missing Supabase environment variables. Please set SUPABASE_URL and ' +
    'SUPABASE_SERVICE_ROLE_KEY (or SUPABASE_KEY) in your .env file.\n\n' +
    'For server-side operations, use SUPABASE_SERVICE_ROLE_KEY from Supabase Settings > API > service_role key'
  );
}

// Create client with service role key (bypasses RLS for server operations)
export const supabase = createClient(supabaseUrl, supabaseKey);

