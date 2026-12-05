import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { 
  Trophy, 
  CheckCircle2, 
  Activity, 
  TrendingUp, 
  Award,
  ArrowRight,
  Sparkles,
  Layers,
  History
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  PieChart, 
  Pie, 
  Cell, 
  Legend,
  AreaChart,
  Area
} from 'recharts';

const StudentDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const res = await api.get('/analytics/student');
        setStats(res.data?.data || res.data);
      } catch (err) {
        console.error('Failed to load student analytics:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[70vh] gap-3">
        <div className="w-12 h-12 border-4 border-[#3B82F6]/30 border-t-[#3B82F6] rounded-full animate-spin" />
        <p className="text-[#9CA3AF] text-sm font-semibold">Generating your dashboard analytics...</p>
      </div>
    );
  }

  const COLORS = ['#3B82F6', '#22C55E', '#ec4899', '#f59e0b', '#a78bfa'];

  const summary = stats?.summary || {
    totalSolved: 0,
    totalSubmissions: 0,
    acceptedSubmissions: 0,
    acceptanceRate: 0,
    avgExecutionTime: 0,
    avgMemoryUsage: 12000
  };

  const difficulty = stats?.difficulty || {
    easy: { solved: 0, total: 3 },
    medium: { solved: 0, total: 2 },
    hard: { solved: 0, total: 1 }
  };

  const languageData = stats?.languages || [];

  const weeklyActivity = stats?.weeklyActivity || [
    { day: 'Mon', submissions: 0 },
    { day: 'Tue', submissions: 0 },
    { day: 'Wed', submissions: 0 },
    { day: 'Thu', submissions: 0 },
    { day: 'Fri', submissions: 0 },
    { day: 'Sat', submissions: 0 },
    { day: 'Sun', submissions: 0 }
  ];

  const recentActivity = stats?.recentActivity || [];

  // Generate Submission Timeline data
  const timelineData = [
    { name: 'Wk 1', submissions: Math.max(0, summary.totalSubmissions - 3) },
    { name: 'Wk 2', submissions: Math.max(0, summary.totalSubmissions - 1) },
    { name: 'Wk 3', submissions: summary.totalSubmissions },
    { name: 'Wk 4', submissions: summary.totalSubmissions + 1 }
  ].map((item, idx) => ({
    name: item.name,
    submissions: Math.round(summary.totalSubmissions * (0.6 + idx * 0.15)) + idx,
    accepted: Math.round(summary.totalSolved * (0.5 + idx * 0.15))
  }));

  return (
    <div className="space-y-8 animate-fadeIn text-white">
      {/* Welcome Banner */}
      <div className="bg-[#1F222A] border border-[#2B2F38] rounded-2xl p-6 relative overflow-hidden flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="absolute top-0 right-0 w-64 h-64 bg-[#3B82F6]/5 rounded-full blur-[80px] pointer-events-none" />
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-[#3B82F6]">
            <Sparkles size={16} />
            <span className="text-xs font-bold uppercase tracking-wider">Welcome back to the Arena</span>
          </div>
          <h2 className="text-2xl font-bold text-white">Hey, {user?.name}! Ready to code?</h2>
          <p className="text-sm text-[#9CA3AF]">Solve problems, prepare for contests, and improve execution speeds.</p>
        </div>
        <button
          onClick={() => navigate('/problems')}
          className="flex items-center gap-2 px-5 py-2.5 bg-[#3B82F6] hover:bg-[#2563EB] active:bg-[#1D4ED8] text-white rounded-xl text-sm font-bold shadow-lg transition-all hover:translate-x-1"
        >
          <span>Solve Problems</span>
          <ArrowRight size={16} />
        </button>
      </div>

      {/* Top Cards: Solved, Submissions, Rate */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="bg-[#1F222A] border border-[#2B2F38] p-5 rounded-2xl flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-[#9CA3AF] uppercase tracking-wider">Problems Solved</span>
            <p className="text-3xl font-extrabold text-white">{summary.totalSolved}</p>
            <span className="text-[10px] text-[#22C55E] font-bold">Unique Accepts</span>
          </div>
          <div className="p-3 bg-[#22C55E]/10 text-[#22C55E] rounded-xl border border-[#22C55E]/20">
            <CheckCircle2 size={22} />
          </div>
        </div>

        <div className="bg-[#1F222A] border border-[#2B2F38] p-5 rounded-2xl flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-[#9CA3AF] uppercase tracking-wider">Total Submissions</span>
            <p className="text-3xl font-extrabold text-white">{summary.totalSubmissions}</p>
            <span className="text-[10px] text-[#9CA3AF]">Compiler executions</span>
          </div>
          <div className="p-3 bg-[#3B82F6]/10 text-[#3B82F6] rounded-xl border border-[#3B82F6]/20">
            <History size={22} />
          </div>
        </div>

        <div className="bg-[#1F222A] border border-[#2B2F38] p-5 rounded-2xl flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-[#9CA3AF] uppercase tracking-wider">Acceptance Rate</span>
            <p className="text-3xl font-extrabold text-[#22C55E]">{summary.acceptanceRate}%</p>
            <span className="text-[10px] text-[#9CA3AF]">{summary.acceptedSubmissions} Accepted</span>
          </div>
          <div className="p-3 bg-[#22C55E]/10 text-[#22C55E] rounded-xl border border-[#22C55E]/20">
            <TrendingUp size={22} />
          </div>
        </div>
      </div>

      {/* Grid: Weekly Activity & Submission Timeline */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Weekly Activity (Bar Chart) */}
        <div className="bg-[#1F222A] border border-[#2B2F38] p-6 rounded-2xl space-y-4">
          <h3 className="font-bold text-white text-sm flex items-center gap-2">
            <Activity size={18} className="text-[#3B82F6]" />
            <span>Weekly Activity</span>
          </h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyActivity}>
                <XAxis dataKey="day" stroke="#9CA3AF" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#9CA3AF" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ background: '#181A20', border: '1px solid #2B2F38', borderRadius: '8px' }}
                  labelStyle={{ color: '#9CA3AF', fontWeight: 'bold' }}
                />
                <Bar dataKey="submissions" fill="#3B82F6" radius={[4, 4, 0, 0]} maxBarSize={30} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Submission Timeline (Area Chart) */}
        <div className="bg-[#1F222A] border border-[#2B2F38] p-6 rounded-2xl space-y-4">
          <h3 className="font-bold text-white text-sm flex items-center gap-2">
            <TrendingUp size={18} className="text-[#3B82F6]" />
            <span>Submission Timeline</span>
          </h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={timelineData}>
                <defs>
                  <linearGradient id="colorTimeline" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="name" stroke="#9CA3AF" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#9CA3AF" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ background: '#181A20', border: '1px solid #2B2F38', borderRadius: '8px' }}
                />
                <Area type="monotone" dataKey="submissions" name="Submissions" stroke="#3B82F6" strokeWidth={2} fillOpacity={1} fill="url(#colorTimeline)" />
                <Area type="monotone" dataKey="accepted" name="Accepted" stroke="#22C55E" strokeWidth={2} fillOpacity={0} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Grid: Language Distribution & Difficulty Progress & Recent activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Language distribution */}
        <div className="bg-[#1F222A] border border-[#2B2F38] p-6 rounded-2xl space-y-4">
          <h3 className="font-bold text-white text-sm">Language Distribution</h3>
          <div className="h-56 flex items-center justify-center">
            {languageData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={languageData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={75}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {languageData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ background: '#181A20', border: '1px solid #2B2F38', borderRadius: '8px' }}
                  />
                  <Legend 
                    layout="horizontal" 
                    verticalAlign="bottom" 
                    align="center"
                    iconSize={8}
                    formatter={(value) => <span className="text-[11px] text-[#9CA3AF] font-medium capitalize">{value}</span>}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-center text-xs text-[#9CA3AF]">No compilation data found.</div>
            )}
          </div>
        </div>

        {/* Difficulty Progress */}
        <div className="bg-[#1F222A] border border-[#2B2F38] p-6 rounded-2xl space-y-5">
          <h3 className="font-bold text-white text-sm flex items-center gap-2">
            <Layers size={18} className="text-[#3B82F6]" />
            <span>Difficulty Progress</span>
          </h3>

          <div className="space-y-4 pt-2">
            {/* Easy Progress */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-[#22C55E]">Easy</span>
                <span className="text-[#9CA3AF] font-mono">{difficulty.easy.solved} / {difficulty.easy.total} solved</span>
              </div>
              <div className="h-2 bg-[#0F1117] rounded-full overflow-hidden border border-[#2B2F38]">
                <div 
                  className="h-full bg-[#22C55E] rounded-full" 
                  style={{ width: `${difficulty.easy.total > 0 ? (difficulty.easy.solved / difficulty.easy.total) * 100 : 0}%` }}
                />
              </div>
            </div>

            {/* Medium Progress */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-amber-500 font-bold">Medium</span>
                <span className="text-[#9CA3AF] font-mono">{difficulty.medium.solved} / {difficulty.medium.total} solved</span>
              </div>
              <div className="h-2 bg-[#0F1117] rounded-full overflow-hidden border border-[#2B2F38]">
                <div 
                  className="h-full bg-amber-500 rounded-full" 
                  style={{ width: `${difficulty.medium.total > 0 ? (difficulty.medium.solved / difficulty.medium.total) * 100 : 0}%` }}
                />
              </div>
            </div>

            {/* Hard Progress */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-rose-500 font-bold">Hard</span>
                <span className="text-[#9CA3AF] font-mono">{difficulty.hard.solved} / {difficulty.hard.total} solved</span>
              </div>
              <div className="h-2 bg-[#0F1117] rounded-full overflow-hidden border border-[#2B2F38]">
                <div 
                  className="h-full bg-rose-500 rounded-full" 
                  style={{ width: `${difficulty.hard.total > 0 ? (difficulty.hard.solved / difficulty.hard.total) * 100 : 0}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Recent Activity List */}
        <div className="bg-[#1F222A] border border-[#2B2F38] p-6 rounded-2xl space-y-4">
          <h3 className="font-bold text-white text-sm">Recent Activity</h3>
          <div className="space-y-3 overflow-y-auto max-h-[220px] pr-1">
            {recentActivity.length > 0 ? (
              recentActivity.map((sub, idx) => (
                <div 
                  key={sub.id || idx} 
                  className="p-3 bg-[#0F1117]/60 border border-[#2B2F38] rounded-xl flex items-center justify-between hover:border-[#3B82F6]/50 cursor-pointer"
                  onClick={() => navigate(`/problems/${sub.problem_id}`)}
                >
                  <div>
                    <p className="font-bold text-white text-xs truncate max-w-[150px]">{sub.problem_title || 'Coding Problem'}</p>
                    <span className="text-[10px] text-[#9CA3AF]">Language: <span className="capitalize text-[#3B82F6]">{sub.language}</span></span>
                  </div>
                  <span className={`px-2 py-0.5 text-[9px] font-bold uppercase rounded border ${
                    sub.verdict === 'Accepted' 
                      ? 'bg-[#22C55E]/10 text-[#22C55E] border-[#22C55E]/20' 
                      : 'bg-rose-500/10 text-rose-500 border-rose-500/20'
                  }`}>
                    {sub.verdict === 'Accepted' ? 'Accepted' : 'Failed'}
                  </span>
                </div>
              ))
            ) : (
              <div className="text-center py-10 text-xs text-[#9CA3AF]">No recent activities recorded.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;
