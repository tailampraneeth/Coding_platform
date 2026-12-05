import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { 
  Users, 
  Code2, 
  FileCode, 
  Plus,
  ArrowRight,
  ShieldCheck
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  BarChart, 
  Bar, 
  Cell
} from 'recharts';

const TeacherDashboard = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [analytics, setAnalytics] = useState(null);
  const fetchDashboardData = async () => {
    try {
      const resAnalytics = await api.get('/analytics/teacher');
      setAnalytics(resAnalytics.data?.data || resAnalytics.data);
    } catch (err) {
      console.error('Failed to load instructor dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[70vh] gap-3">
        <div className="w-12 h-12 border-4 border-[#3B82F6]/30 border-t-[#3B82F6] rounded-full animate-spin" />
        <p className="text-[#9CA3AF] text-sm font-semibold">Generating teacher dashboard intel...</p>
      </div>
    );
  }

  const summary = analytics?.summary || {
    totalStudents: 0,
    activeContests: 0,
    totalProblems: 0,
    totalSubmissions: 0,
    avgSuccessRate: 0
  };

  const difficultyStats = analytics?.difficultyStats || [
    { name: 'Easy', count: 0 },
    { name: 'Medium', count: 0 },
    { name: 'Hard', count: 0 }
  ];

  const submissionsTimeline = analytics?.submissionsTimeline || [];

  const COLORS = ['#22C55E', '#f59e0b', '#ef4444'];

  return (
    <div className="space-y-8 animate-fadeIn text-white">
      {/* Header Banner */}
      <div className="bg-[#1F222A] border border-[#2B2F38] rounded-2xl p-6 relative overflow-hidden flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="absolute top-0 right-0 w-64 h-64 bg-[#3B82F6]/5 rounded-full blur-[80px] pointer-events-none" />
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-[#3B82F6]">
            <ShieldCheck size={16} />
            <span className="text-xs font-bold uppercase tracking-wider">Instructor Hub</span>
          </div>
          <h2 className="text-2xl font-bold text-white">Control Panel</h2>
          <p className="text-sm text-[#9CA3AF]">Manage coding challenges, design contests, and review classroom analytics.</p>
        </div>
      </div>

      {/* Cards: Total Problems, Registered Students, Total Submissions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <div 
          onClick={() => navigate('/problems')}
          className="bg-[#1F222A] border border-[#2B2F38] p-5 rounded-2xl flex items-center justify-between cursor-pointer hover:border-[#3B82F6]/60 hover:shadow-lg transition-all hover:-translate-y-1"
          title="Go to Problems Archive"
        >
          <div className="space-y-1">
            <span className="text-xs font-semibold text-[#9CA3AF] uppercase tracking-wider">Total Problems</span>
            <p className="text-3xl font-extrabold text-white">{summary.totalProblems}</p>
            <span className="text-[10px] text-[#3B82F6] font-semibold">Manage Bank &rarr;</span>
          </div>
          <div className="p-3 bg-[#3B82F6]/10 text-[#3B82F6] rounded-xl border border-[#3B82F6]/20">
            <Code2 size={20} />
          </div>
        </div>

        <div 
          onClick={() => {}} // Remains on analytics
          className="bg-[#1F222A] border border-[#2B2F38] p-5 rounded-2xl flex items-center justify-between"
        >
          <div className="space-y-1">
            <span className="text-xs font-semibold text-[#9CA3AF] uppercase tracking-wider">Registered Students</span>
            <p className="text-3xl font-extrabold text-white">{summary.totalStudents}</p>
            <span className="text-[10px] text-[#9CA3AF]">Enrolled members</span>
          </div>
          <div className="p-3 bg-[#3B82F6]/10 text-[#3B82F6] rounded-xl border border-[#3B82F6]/20">
            <Users size={20} />
          </div>
        </div>

        <div 
          onClick={() => {}} // Remains on analytics
          className="bg-[#1F222A] border border-[#2B2F38] p-5 rounded-2xl flex items-center justify-between"
        >
          <div className="space-y-1">
            <span className="text-xs font-semibold text-[#9CA3AF] uppercase tracking-wider">Total Submissions</span>
            <p className="text-3xl font-extrabold text-[#3B82F6]">{summary.totalSubmissions}</p>
            <span className="text-[10px] text-[#3B82F6] font-semibold">Grader throughput</span>
          </div>
          <div className="p-3 bg-[#3B82F6]/10 text-[#3B82F6] rounded-xl border border-[#3B82F6]/20">
            <FileCode size={20} />
          </div>
        </div>
      </div>

      {/* Quick Action Sections */}
      <div className="grid grid-cols-1 gap-6">
        <div 
          onClick={() => navigate('/teacher/problems/new')}
          className="bg-[#1F222A] border border-[#2B2F38] p-5 rounded-xl flex items-center gap-4 cursor-pointer hover:border-[#3B82F6]/60 transition-all"
        >
          <div className="p-3 bg-[#3B82F6]/10 text-[#3B82F6] rounded-lg">
            <Plus size={18} />
          </div>
          <div>
            <h4 className="font-bold text-white text-sm">Create Problem</h4>
            <p className="text-[10px] text-[#9CA3AF]">Publish a new challenge case</p>
          </div>
        </div>
      </div>

      {/* Grid: Submissions Area Timeline & Roster Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Timeline area chart */}
        <div className="bg-[#1F222A] border border-[#2B2F38] p-6 rounded-2xl lg:col-span-2 space-y-4">
          <h3 className="font-bold text-white text-sm">Platform Submissions Volume</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={submissionsTimeline}>
                <defs>
                  <linearGradient id="colorSubmissions" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="date" stroke="#9CA3AF" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#9CA3AF" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ background: '#181A20', border: '1px solid #2B2F38', borderRadius: '8px' }}
                />
                <Area type="monotone" dataKey="submissions" name="Submissions" stroke="#3B82F6" strokeWidth={2} fillOpacity={1} fill="url(#colorSubmissions)" />
                <Area type="monotone" dataKey="accepted" name="Accepted" stroke="#22C55E" strokeWidth={2} fillOpacity={0} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Problem difficulty breakdown */}
        <div className="bg-[#1F222A] border border-[#2B2F38] p-6 rounded-2xl space-y-4">
          <h3 className="font-bold text-white text-sm">Problem Levels</h3>
          <div className="h-64 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={difficultyStats}>
                <XAxis dataKey="name" stroke="#9CA3AF" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#9CA3AF" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{ background: '#181A20', border: '1px solid #2B2F38', borderRadius: '8px' }}
                />
                <Bar dataKey="count" fill="#8884d8" radius={[4, 4, 0, 0]} maxBarSize={30}>
                  {difficultyStats.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TeacherDashboard;
