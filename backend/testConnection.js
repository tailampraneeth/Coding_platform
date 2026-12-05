import { supabase } from './services/supabaseClient.js';

async function verifyConnection() {
  console.log("🔌 Attempting to connect to your Supabase project...");
  console.log(`URL: ${process.env.SUPABASE_URL}`);
  
  try {
    // 1. Check if we can query users
    const { data: users, error: userError } = await supabase
      .from('users')
      .select('id, name, email')
      .limit(3);
      
    if (userError) {
      console.error("❌ Failed to query 'users' table. It might not be created yet.");
      console.error(`Error details: ${userError.message}`);
      return;
    }

    console.log(`✅ Connection Successful! Verified 'users' table access. Found ${users.length} pre-seeded users:`);
    users.forEach(u => console.log(`   - ${u.name} (${u.email})`));

    // 2. Check if we can query problems
    const { data: problems, error: problemError } = await supabase
      .from('problems')
      .select('id, title, difficulty')
      .limit(3);

    if (problemError) {
      console.error("❌ Failed to query 'problems' table.");
      console.error(`Error details: ${problemError.message}`);
      return;
    }
    
    console.log(`✅ Verified 'problems' table access. Found ${problems.length} problems in database.`);

  } catch (err) {
    console.error("💥 System crash or network exception occurred during connection check:");
    console.error(err.message);
  }
}

verifyConnection();
