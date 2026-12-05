import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Terminal, Lock, Mail, Loader2, X, CheckCircle2 } from 'lucide-react';

const Login = () => {
  const { login, user } = useAuth();
  const navigate = useNavigate();
  
  // Login input states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [roleMode, setRoleMode] = useState('student'); // 'student', 'teacher'
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  
  // Forgot Password modal states
  const [forgotModalOpen, setForgotModalOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetSent, setResetSent] = useState(false);

  // Auto redirect if session is already active
  React.useEffect(() => {
    if (user) {
      navigate(user.role === 'Teacher' || user.role === 'Admin' ? '/teacher' : '/');
    }
  }, [user, navigate]);

  const handleRoleToggle = (role) => {
    setRoleMode(role);
    setEmail('');
    setPassword('');
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please fill in all fields.');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      const u = await login(email, password);
      navigate(u.role === 'Teacher' || u.role === 'Admin' ? '/teacher' : '/');
    } catch (err) {
      setError(err.message || 'Invalid email or password.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotSubmit = (e) => {
    e.preventDefault();
    if (!resetEmail) return;
    setResetSent(true);
    setTimeout(() => {
      setForgotModalOpen(false);
      setResetSent(false);
      setResetEmail('');
      alert('Password reset instructions have been dispatched to ' + resetEmail + ' (Simulated)');
    }, 1500);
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
            <h1 className="text-xl font-bold tracking-tight text-white leading-none">Coding Arena</h1>
            <span className="text-[10px] text-[#3B82F6] tracking-wider font-bold uppercase mt-1 block">Institute Coding Platform</span>
          </div>
        </div>

        {/* Card Panel */}
        <div className="bg-[#1F222A] rounded-2xl border border-[#2B2F38] p-8 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#3B82F6] to-[#22C55E]" />
          
          {/* Tab role selector */}
          <div className="flex bg-[#0F1117] p-1 border border-[#2B2F38] rounded-xl mb-6">
            <button
              onClick={() => handleRoleToggle('student')}
              className={`flex-1 py-2 text-xs font-bold uppercase rounded-lg tracking-wider transition-all ${
                roleMode === 'student'
                  ? 'bg-[#3B82F6] text-white'
                  : 'text-[#9CA3AF] hover:text-white'
              }`}
            >
              Student
            </button>
            <button
              onClick={() => handleRoleToggle('teacher')}
              className={`flex-1 py-2 text-xs font-bold uppercase rounded-lg tracking-wider transition-all ${
                roleMode === 'teacher'
                  ? 'bg-[#3B82F6] text-white'
                  : 'text-[#9CA3AF] hover:text-white'
              }`}
            >
              Instructor
            </button>
          </div>

          <h2 className="text-lg font-bold text-white mb-1">
            {roleMode === 'student' ? 'Student Workspace Login' : 'Instructor Admin Login'}
          </h2>
          <p className="text-xs text-[#9CA3AF] mb-6">Enter credentials to authenticate into the coding arena.</p>

          {error && (
            <div className="mb-4 p-3 bg-rose-500/10 border border-rose-500/20 text-rose-500 text-xs rounded-xl font-semibold">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4 select-text">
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
                  placeholder={roleMode === 'student' ? 'student@institute.edu' : 'teacher@institute.edu'}
                  className="w-full pl-10 pr-4 py-2.5 bg-[#0F1117] border border-[#2B2F38] rounded-xl text-sm text-[#FFFFFF] placeholder-[#9CA3AF]/40 focus:outline-none focus:border-[#3B82F6] transition-all"
                  required
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="text-[10px] font-bold text-[#9CA3AF] uppercase tracking-wider">Password</label>
                <button
                  type="button"
                  onClick={() => setForgotModalOpen(true)}
                  className="text-[10px] text-[#3B82F6] hover:text-[#3B82F6]/80 font-bold uppercase tracking-wider"
                >
                  Forgot password?
                </button>
              </div>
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
                  <span>Authenticating...</span>
                </>
              ) : (
                <span>Sign In</span>
              )}
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-[#2B2F38] text-center select-text">
            <p className="text-xs text-[#9CA3AF]">
              Don't have an account?{' '}
              <Link to="/register" className="text-[#3B82F6] hover:text-[#3B82F6]/80 font-bold">
                Register as Student/Teacher
              </Link>
            </p>
          </div>
        </div>


      </div>

      {/* Forgot Password Modal Simulator */}
      {forgotModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="w-full max-w-md bg-[#1F222A] border border-[#2B2F38] rounded-2xl p-6 relative animate-fadeIn shadow-2xl">
            <button 
              onClick={() => setForgotModalOpen(false)}
              className="absolute top-4 right-4 text-[#9CA3AF] hover:text-white"
            >
              <X size={18} />
            </button>
            <h3 className="font-bold text-white text-base mb-2">Simulate Password Recovery</h3>
            <p className="text-xs text-[#9CA3AF] mb-4">Provide your email address to simulate standard token resets.</p>
            
            <form onSubmit={handleForgotSubmit} className="space-y-4">
              <input
                type="email"
                placeholder="email@institute.edu"
                value={resetEmail}
                onChange={(e) => setResetEmail(e.target.value)}
                className="w-full px-4 py-2.5 bg-[#0F1117] border border-[#2B2F38] rounded-xl text-sm text-white focus:outline-none focus:border-[#3B82F6]"
                required
              />
              <button
                type="submit"
                disabled={resetSent}
                className="w-full py-2.5 bg-[#3B82F6] hover:bg-[#2563EB] text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5"
              >
                {resetSent ? (
                  <>
                    <Loader2 size={14} className="animate-spin" />
                    <span>Sending reset instructions...</span>
                  </>
                ) : (
                  <span>Send Recovery Token</span>
                )}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Login;
