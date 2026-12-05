import { supabase } from './supabaseClient.js';
import { dbService } from './dbService.js';

export const authService = {
  register: async (name, email, password, role) => {
    // 1. Explicit check in public table first to avoid redundant Auth calls
    const existingPublicUser = await dbService.getUserByEmail(email);
    if (existingPublicUser) {
      throw new Error('A user with this email is already registered.');
    }

    // 2. Sign up with Supabase Auth
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          name,
          role
        }
      }
    });

    if (error) {
      // Self-heal: If user exists in Supabase Auth but not in public users table
      if (error.message.toLowerCase().includes('already registered') || error.status === 400) {
        try {
          const { data: adminData, error: adminError } = await supabase.auth.admin.listUsers();
          if (!adminError && adminData?.users) {
            const authUser = adminData.users.find(u => u.email.toLowerCase() === email.toLowerCase());
            if (authUser) {
              // Create the missing public user profile
              const newUser = await dbService.createUser({
                id: authUser.id,
                name,
                email,
                role
              });
              return {
                token: '', // Require login to establish a fresh session token
                user: newUser
              };
            }
          }
        } catch (healErr) {
          console.error('Failed to self-heal public profile on registration:', healErr);
        }
      }
      throw error;
    }

    if (!data.user) {
      throw new Error('Auth registration failed: No user returned.');
    }

    // 3. Write details to public users database table
    const newUser = await dbService.createUser({
      id: data.user.id,
      name,
      email,
      role
    });

    return {
      token: data.session?.access_token || '',
      user: newUser
    };
  },

  login: async (email, password) => {
    // Authenticate credentials with Supabase Auth
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    if (error) throw error;
    if (!data.user || !data.session) {
      throw new Error('Auth login failed: Session missing.');
    }

    // Retrieve corresponding user record
    let user = await dbService.getUserById(data.user.id);
    if (!user) {
      // Self-heal: Create profile on-the-fly using Auth token metadata if row is missing
      console.log(`[AUTH] Healing missing public profile record for ID: ${data.user.id}`);
      user = await dbService.createUser({
        id: data.user.id,
        name: data.user.user_metadata?.name || email.split('@')[0],
        email: data.user.email,
        role: data.user.user_metadata?.role || 'Student'
      });
    }

    return {
      token: data.session.access_token,
      user
    };
  },

  getUserByToken: async (token) => {
    const { data: { user }, error } = await supabase.auth.getUser(token);
    if (error || !user) {
      throw error || new Error('Invalid or expired session.');
    }
    return user;
  }
};
