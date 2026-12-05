import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  LayoutDashboard, 
  Code2, 
  History, 
  LogOut, 
  ChevronRight, 
  Terminal, 
  Compass,
  ShieldCheck
} from 'lucide-react';

const DashboardLayout = ({ children }) => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  if (!user) {
    return null;
  }

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isTeacher = user.role === 'Teacher' || user.role === 'Admin';

  const studentNavigation = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Problems', path: '/problems', icon: Code2 },
    { name: 'My Submissions', path: '/submissions', icon: History },
    { name: 'Profile', path: '/profile', icon: ShieldCheck },
  ];

  const teacherNavigation = [
    { name: 'Dashboard', path: '/teacher', icon: LayoutDashboard },
    { name: 'Problems', path: '/problems', icon: Code2 },
    { name: 'Student Submissions', path: '/submissions', icon: History },
    { name: 'Analytics', path: '/teacher/analytics', icon: Compass },
    { name: 'Profile', path: '/profile', icon: ShieldCheck },
  ];

  const navigation = isTeacher ? teacherNavigation : studentNavigation;

  return (
    <div className="min-h-screen flex bg-[#0F1117] text-[#FFFFFF]">
      {/* Sidebar - Hex #181A20 */}
      <aside className="w-64 bg-[#181A20] border-r border-[#2B2F38] flex flex-col justify-between fixed top-0 bottom-0 left-0 z-30 select-none">
        <div>
          {/* Header/Logo */}
          <div className="p-6 border-b border-[#2B2F38] flex items-center gap-3">
            <div className="p-2 bg-[#3B82F6]/10 rounded-lg text-[#3B82F6] border border-[#3B82F6]/20">
              <Terminal size={22} className="text-[#3B82F6]" />
            </div>
            <div>
              <h1 className="font-bold text-lg leading-none text-glow text-white">Coding Arena</h1>
              <span className="text-[10px] text-[#3B82F6] tracking-wider font-bold uppercase">Institute Coding Platform</span>
            </div>
          </div>

          {/* User profile Summary */}
          <div className="p-4 mx-4 my-6 bg-[#1F222A] rounded-xl border border-[#2B2F38] flex items-center gap-3">
            <img 
              src={user.avatar} 
              alt={user.name} 
              className="w-10 h-10 rounded-full border border-[#3B82F6]/30 bg-slate-900"
            />
            <div className="overflow-hidden">
              <p className="font-semibold text-sm truncate text-white">{user.name}</p>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-semibold ${
                  isTeacher 
                    ? 'bg-purple-500/10 text-purple-400 border border-purple-500/20' 
                    : 'bg-[#3B82F6]/10 text-[#3B82F6] border border-[#3B82F6]/20'
                }`}>
                  {user.role}
                </span>
              </div>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="px-4 space-y-1">
            {navigation.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.name}
                  to={item.path}
                  className={`flex items-center justify-between px-4 py-3 rounded-lg text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-[#3B82F6]/10 text-[#3B82F6] border border-[#3B82F6]/20'
                      : 'text-[#9CA3AF] hover:text-white hover:bg-[#1F222A]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon size={18} className={isActive ? 'text-[#3B82F6]' : 'text-[#9CA3AF]'} />
                    <span>{item.name}</span>
                  </div>
                  {isActive && <ChevronRight size={14} className="text-[#3B82F6]" />}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer */}
        <div className="p-4 border-t border-[#2B2F38] space-y-2">

          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium text-rose-400 hover:text-rose-300 hover:bg-rose-500/5 transition-all"
          >
            <LogOut size={18} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 pl-64 flex flex-col min-h-screen">
        {/* Top Navbar */}
        <header className="h-16 border-b border-[#2B2F38] flex items-center justify-between px-8 bg-[#181A20] sticky top-0 z-20 select-none">
          <div className="flex items-center gap-2">
            <span className="text-xs text-[#9CA3AF]">Workspace</span>
            <span className="text-xs text-[#2B2F38]">/</span>
            <span className="text-xs font-semibold text-[#3B82F6] capitalize">
              {location.pathname.split('/')[1] || 'dashboard'}
            </span>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="text-xs text-[#9CA3AF] font-semibold">{user.name}</span>
              <img 
                src={user.avatar} 
                alt="user avatar" 
                className="w-8 h-8 rounded-full border border-[#2B2F38]" 
              />
            </div>
          </div>
        </header>

        {/* Viewport page container */}
        <main className="flex-grow p-8">
          {children}
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
