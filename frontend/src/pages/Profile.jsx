import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { 
  User, 
  Mail, 
  Award, 
  Flame, 
  Trophy, 
  CalendarDays, 
  ShieldAlert, 
  CheckCircle2 
} from 'lucide-react';

const Profile = () => {
  const { user: authUser } = useAuth();
  const [profileData, setProfileData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await api.get('/auth/profile');
        setProfileData(res.data?.data || res.data);
      } catch (err) {
        console.error('Failed to load user profile:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[70vh] gap-3">
        <div className="w-12 h-12 border-4 border-[#3B82F6]/30 border-t-[#3B82F6] rounded-full animate-spin" />
        <p className="text-[#9CA3AF] text-sm font-semibold">Retrieving profile credentials...</p>
      </div>
    );
  }

  const profile = profileData || authUser || {};
  const isTeacher = profile.role === 'Teacher' || profile.role === 'Admin';

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fadeIn text-white">
      {/* Profile Header Card */}
      <div className="bg-[#1F222A] border border-[#2B2F38] rounded-2xl p-8 relative overflow-hidden flex flex-col sm:flex-row items-center gap-6 shadow-2xl">
        <div className="absolute top-0 right-0 w-80 h-80 bg-[#3B82F6]/5 rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-[#22C55E]/3 rounded-full blur-[100px] pointer-events-none" />
        
        {/* Avatar */}
        <div className="relative group select-none">
          <div className="absolute -inset-0.5 bg-gradient-to-r from-[#3B82F6] to-[#22C55E] rounded-full blur opacity-30 group-hover:opacity-60 transition duration-500" />
          <img 
            src={profile.avatar} 
            alt={profile.name} 
            className="relative w-28 h-28 rounded-full border-2 border-[#2B2F38] bg-slate-900 shadow-xl"
          />
        </div>

        {/* User metadata */}
        <div className="space-y-3 flex-grow text-center sm:text-left select-text">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
            <h2 className="text-2xl font-extrabold text-white">{profile.name}</h2>
            <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider ${
              isTeacher 
                ? 'bg-purple-500/10 text-purple-400 border border-purple-500/20' 
                : 'bg-[#3B82F6]/10 text-[#3B82F6] border border-[#3B82F6]/20'
            }`}>
              {profile.role}
            </span>
          </div>

          <div className="flex flex-col gap-2 text-xs text-[#9CA3AF]">
            <div className="flex items-center justify-center sm:justify-start gap-2">
              <Mail size={14} className="text-[#9CA3AF]/60" />
              <span>{profile.email}</span>
            </div>
            <div className="flex items-center justify-center sm:justify-start gap-2">
              <CalendarDays size={14} className="text-[#9CA3AF]/60" />
              <span>Registered on: {new Date(profile.created_at || Date.now()).toLocaleDateString(undefined, { dateStyle: 'long' })}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Roster stats panels */}
      {!isTeacher ? (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="bg-[#1F222A] border border-[#2B2F38] p-6 rounded-2xl flex items-center justify-between shadow-lg">
            <div className="space-y-1">
              <span className="text-[10px] font-bold text-[#9CA3AF] uppercase tracking-wider">Problems Solved</span>
              <p className="text-3xl font-extrabold text-white">{profile.total_solved || 0}</p>
              <span className="text-[10px] text-[#22C55E] font-bold flex items-center gap-1">
                <CheckCircle2 size={10} /> Verified accepts
              </span>
            </div>
            <div className="p-3 bg-[#22C55E]/10 text-[#22C55E] rounded-xl border border-[#22C55E]/20">
              <Trophy size={20} />
            </div>
          </div>

          <div className="bg-[#1F222A] border border-[#2B2F38] p-6 rounded-2xl flex items-center justify-between shadow-lg">
            <div className="space-y-1">
              <span className="text-[10px] font-bold text-[#9CA3AF] uppercase tracking-wider">Current Streak</span>
              <p className="text-3xl font-extrabold text-white">{profile.current_streak || 0} days</p>
              <span className="text-[10px] text-amber-500 font-bold">Keep coding!</span>
            </div>
            <div className="p-3 bg-amber-500/10 text-amber-500 rounded-xl border border-amber-500/20">
              <Flame size={20} />
            </div>
          </div>

          <div className="bg-[#1F222A] border border-[#2B2F38] p-6 rounded-2xl flex items-center justify-between shadow-lg">
            <div className="space-y-1">
              <span className="text-[10px] font-bold text-[#9CA3AF] uppercase tracking-wider">Longest Streak</span>
              <p className="text-3xl font-extrabold text-[#3B82F6]">{profile.longest_streak || 0} days</p>
              <span className="text-[10px] text-[#3B82F6] font-bold">All-time record</span>
            </div>
            <div className="p-3 bg-[#3B82F6]/10 text-[#3B82F6] rounded-xl border border-[#3B82F6]/20">
              <Award size={20} />
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-[#1F222A] border border-[#2B2F38] p-6 rounded-2xl shadow-lg space-y-4">
          <div className="flex items-center gap-2 text-purple-400">
            <Award size={18} />
            <h3 className="font-bold text-sm uppercase tracking-wider">Instructor Authority</h3>
          </div>
          <p className="text-xs text-[#9CA3AF] leading-relaxed">
            As an authorized instructor at this academy, you have administrative permission to compile standard coding tasks, deploy test suites, review classroom dashboard graphs, inspect student submission runs, and schedule online coding tournaments.
          </p>
        </div>
      )}
    </div>
  );
};

export default Profile;
