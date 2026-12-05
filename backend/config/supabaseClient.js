import { createClient } from '@supabase/supabase-js';
import { config } from './env.js';

// Singleton initialization pattern
export const supabase = createClient(config.SUPABASE_URL, config.SUPABASE_KEY, {
  auth: {
    persistSession: false
  }
});

console.log('✅ [SUPABASE] Client initialized securely using environment-derived configurations.');
