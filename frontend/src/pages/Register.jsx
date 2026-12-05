import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Terminal, Lock, Mail, User, Loader2, Users } from 'lucide-react';

const Register = () => {
  const { register, user } = useAuth();
  const navigate = useNavigate();
  
  // Registration state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('Student'); // 'Student', 'Teacher'
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Auto redirect if already logged in
  React.useEffect(() => {
    if (user) {
      navigate(user.role === 'Teacher' || user.role === 'Admin' ? '/teacher' : '/');
    }
  }, [user, navigate]);

  const handleRoleToggle = (selectedRole) => {
    setRole(selectedRole);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !email || !password || !role) {
      setError('Please fill in all fields.');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      const u = await register(name, email, password, role);
      navigate(u.role === 'Teacher' || u.role === 'Admin' ? '/teacher' : '/');
    } catch (err) {
      setError(err.message || 'Registration failed. Email might be in use.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0F1117] px-4 relative select-none">
      {/* Decorative Blur Spheres */}
      <div className="absolute top-1/4 left-1/4 w-80 h-80 bg-[#3B82F6]/5 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-[#22C55E]/3 rounded-full blur-[100px] pointer-events-none" />

      <div className="w-full max-w-md z-10 space-y-6">
        {/* Brand Logo */}
        <div className="flex items-center justify-center gap-3">
          <div className="p-2.5 bg-[#3B82F6]/10 rounded-xl text-[#3B82F6] border border-[#3B82F6]/20 shadow-lg">
            <Terminal size={26} />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-white leading-none font-sans">Coding Arena</h1>
            <span className="text-[10px] text-[#3B82F6] tracking-wider font-bold uppercase mt-1 block">Institute Coding Platform</span>
          </div>
        </div>

        {/* Card Panel */}
        <div className="bg-[#1F222A] rounded-2xl border border-[#2B2F38] p-8 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#3B82F6] to-[#22C55E]" />
          
          {/* Tab role selector */}
          <div className="flex bg-[#0F1117] p-1 border border-[#2B2F38] rounded-xl mb-6">
            <button
              onClick={() => handleRoleToggle('Student')}
              className={`flex-1 py-2 text-xs font-bold uppercase rounded-lg tracking-wider transition-all ${
                role === 'Student'
                  ? 'bg-[#3B82F6] text-white'
                  : 'text-[#9CA3AF] hover:text-white'
              }`}
            >
              Student
            </button>
            <button
              onClick={() => handleRoleToggle('Teacher')}
              className={`flex-1 py-2 text-xs font-bold uppercase rounded-lg tracking-wider transition-all ${
                role === 'Teacher'
                  ? 'bg-[#3B82F6] text-white'
                  : 'text-[#9CA3AF] hover:text-white'
              }`}
            >
              Instructor
            </button>
          </div>

          <h2 className="text-lg font-bold text-white mb-1">
            {role === 'Student' ? 'Student Registration' : 'Instructor Registration'}
          </h2>
          <p className="text-xs text-[#9CA3AF] mb-6">Register a new profile in the academic coding platform.</p>

          {error && (
            <div className="mb-4 p-3 bg-rose-500/10 border border-rose-500/20 text-rose-500 text-xs rounded-xl font-semibold">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4 select-text">
            <div>
              <label className="block text-[10px] font-bold text-[#9CA3AF] uppercase tracking-wider mb-2">Full Name</label>
              <div className="relative select-none">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-[#9CA3AF]/60">
                  <User size={15} />
                </span>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="John Doe"
                  className="w-full pl-10 pr-4 py-2.5 bg-[#0F1117] border border-[#2B2F38] rounded-xl text-sm text-[#FFFFFF] placeholder-[#9CA3AF]/40 focus:outline-none focus:border-[#3B82F6] transition-all"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-[#9CA3AF] uppercase tracking-wider mb-2">Email Address</label>
              <div className="relative select-none">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-[#9CA3AF]/60">
                  <Mail size={15} />
                </span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={role === 'Student' ? 'student@institute.edu' : 'teacher@institute.edu'}
                  className="w-full pl-10 pr-4 py-2.5 bg-[#0F1117] border border-[#2B2F38] rounded-xl text-sm text-[#FFFFFF] placeholder-[#9CA3AF]/40 focus:outline-none focus:border-[#3B82F6] transition-all"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-[#9CA3AF] uppercase tracking-wider mb-2">Password</label>
              <div className="relative select-none">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-[#9CA3AF]/60">
                  <Lock size={15} />
                </span>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-2.5 bg-[#0F1117] border border-[#2B2F38] rounded-xl text-sm text-[#FFFFFF] placeholder-[#9CA3AF]/40 focus:outline-none focus:border-[#3B82F6] transition-all"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full flex items-center justify-center gap-2 mt-2 py-3 px-4 bg-[#3B82F6] hover:bg-[#2563EB] active:bg-[#1D4ED8] text-white rounded-xl text-sm font-bold shadow-lg shadow-[#3B82F6]/10 border border-[#3B82F6]/30 transition-all disabled:opacity-50 select-none"
            >
              {submitting ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  <span>Registering...</span>
                </>
              ) : (
                <span>Register</span>
              )}
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-[#2B2F38] text-center select-text">
            <p className="text-xs text-[#9CA3AF]">
              Already have an account?{' '}
              <Link to="/login" className="text-[#3B82F6] hover:text-[#3B82F6]/80 font-bold">
                Sign in instead
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
