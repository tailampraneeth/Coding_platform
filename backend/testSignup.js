import { authService } from './services/authService.js';
import { config } from './config/env.js';

async function test() {
  console.log("🧪 Initiating test signup request...");
  const testEmail = `test-${Date.now()}@institute.edu`;
  const testPassword = "password123";
  const testName = "Test Student";
  const testRole = "Student";

  try {
    const result = await authService.register(testName, testEmail, testPassword, testRole);
    console.log("✅ Test signup succeeded!", result);
  } catch (err) {
    console.error("❌ Test signup failed!");
    console.error("Error Name:", err.name);
    console.error("Error Message:", err.message);
    console.error("Error Status:", err.status);
    console.error("Error Code:", err.code);
    console.error("Full Error Details:", err);
    if (err.cause) {
      console.error("Error Cause:", err.cause);
    }
  }
}

test();
