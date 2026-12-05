import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '../.env') });

const requiredEnv = ['SUPABASE_URL', 'AI_SIMULATOR'];
const missing = [];

for (const key of requiredEnv) {
  if (!process.env[key] || process.env[key].trim() === '') {
    missing.push(key);
  }
}

// Check for Supabase Key
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_KEY;
if (!supabaseKey || supabaseKey.trim() === '' || supabaseKey.includes('your_supabase_service_role_key')) {
  missing.push('SUPABASE_SERVICE_ROLE_KEY / SUPABASE_KEY');
}

if (process.env.SUPABASE_URL && process.env.SUPABASE_URL.includes('your-supabase-project')) {
  missing.push('SUPABASE_URL (default placeholder detected)');
}

if (missing.length > 0) {
  console.error('\n❌ Critical Startup Error: Missing or default environment variables:');
  missing.forEach(m => console.error(`   - ${m}`));
  console.error('\nServer launch aborted. Please configure backend/.env with your real Supabase credentials.\n');
  process.exit(1);
}

export const config = {
  PORT: parseInt(process.env.PORT || '5000', 10),
  SUPABASE_URL: process.env.SUPABASE_URL,
  SUPABASE_KEY: supabaseKey,
  AI_SIMULATOR: process.env.AI_SIMULATOR === 'true',
  NODE_ENV: process.env.NODE_ENV || 'development'
};
