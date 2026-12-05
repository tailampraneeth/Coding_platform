import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { 
  Code2, 
  CheckCircle2, 
  HelpCircle, 
  Search, 
  Plus, 
  Edit3, 
  Trash2, 
  ArrowUpDown,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';

const ProblemsList = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [problems, setProblems] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Search & Filter state
  const [search, setSearch] = useState('');
  const [selectedDifficulty, setSelectedDifficulty] = useState('All');
  const [sortBy, setSortBy] = useState('title'); // 'title', 'difficulty', 'acceptance'
  const [sortOrder, setSortOrder] = useState('asc'); // 'asc', 'desc'
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  useEffect(() => {
    const loadData = async () => {
      try {
        const resProbs = await api.get('/problems');
        const problemsArray = resProbs.data?.data || resProbs.data;
        setProblems(Array.isArray(problemsArray) ? problemsArray : []);

        if (user && user.role === 'Student') {
          const resSubs = await api.get('/submissions');
          const submissionsArray = resSubs.data?.data || resSubs.data;
          setSubmissions(Array.isArray(submissionsArray) ? submissionsArray : []);
        }
      } catch (err) {
        console.error('Error loading problems archive:', err);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [user]);

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    if (!window.confirm('Delete this problem permanently?')) return;
    try {
      await api.delete(`/problems/${id}`);
      setProblems(problems.filter(p => p.id !== id));
    } catch (err) {
      alert('Failed to delete problem: ' + (err.response?.data?.error || err.message));
    }
  };

  const getProblemStatus = (problemId) => {
    if (!user || user.role !== 'Student') return 'unattempted';
    const problemSubs = submissions.filter(s => s.problem_id === problemId);
    if (problemSubs.length === 0) return 'unattempted';
    const hasAccepted = problemSubs.some(s => s.verdict === 'Accepted');
    return hasAccepted ? 'solved' : 'attempted';
  };

  // Toggle Sort settings
  const handleSort = (field) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
    setCurrentPage(1); // Reset page on sort
  };

  // Filter & Sort evaluation
  const filteredProblems = problems
    .filter(p => {
      const matchesSearch = p.title.toLowerCase().includes(search.toLowerCase()) || 
        (p.tags && p.tags.some(t => t.toLowerCase().includes(search.toLowerCase())));
      const matchesDiff = selectedDifficulty === 'All' || p.difficulty === selectedDifficulty;
      return matchesSearch && matchesDiff;
    })
    .sort((a, b) => {
      let comparison = 0;
      if (sortBy === 'title') {
        comparison = a.title.localeCompare(b.title);
      } else if (sortBy === 'difficulty') {
        const order = { 'Easy': 1, 'Medium': 2, 'Hard': 3 };
        comparison = (order[a.difficulty] || 0) - (order[b.difficulty] || 0);
      } else if (sortBy === 'acceptance') {
        comparison = a.acceptance_rate - b.acceptance_rate;
      }
      return sortOrder === 'asc' ? comparison : -comparison;
    });

  // Pagination bounds
  const totalPages = Math.ceil(filteredProblems.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedProblems = filteredProblems.slice(startIndex, startIndex + itemsPerPage);

  const isTeacher = user?.role === 'Teacher' || user?.role === 'Admin';

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[70vh] gap-3">
        <div className="w-12 h-12 border-4 border-[#3B82F6]/30 border-t-[#3B82F6] rounded-full animate-spin" />
        <p className="text-[#9CA3AF] text-sm font-semibold">Opening problems archive...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header section */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white flex items-center gap-2">
            <Code2 size={24} className="text-[#3B82F6]" />
            <span>Problem Sets</span>
          </h2>
          <p className="text-sm text-[#9CA3AF]">Solve exercises, review acceptance stats, and compile standard algorithm submissions.</p>
        </div>

        {isTeacher && (
          <button
            onClick={() => navigate('/teacher/problems/new')}
            className="flex items-center gap-2 px-5 py-2.5 bg-[#22C55E] hover:bg-[#1ebd52] active:bg-[#19a144] text-white rounded-xl text-sm font-bold shadow-lg transition-all"
          >
            <Plus size={16} />
            <span>Create Problem</span>
          </button>
        )}
      </div>

      {/* Filters bar */}
      <div className="flex flex-col md:flex-row gap-4 justify-between items-stretch md:items-center">
        {/* Search Input */}
        <div className="relative flex-1 max-w-md">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-[#9CA3AF]">
            <Search size={16} />
          </span>
          <input
            type="text"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
            placeholder="Search problems by name or tag (e.g. arrays)..."
            className="w-full pl-10 pr-4 py-2 bg-[#181A20] border border-[#2B2F38] rounded-xl text-sm text-[#FFFFFF] placeholder-[#9CA3AF]/40 focus:outline-none focus:border-[#3B82F6] transition-all"
          />
        </div>

        {/* Difficulty filter buttons */}
        <div className="flex items-center gap-2 bg-[#181A20] border border-[#2B2F38] p-1 rounded-xl">
          {['All', 'Easy', 'Medium', 'Hard'].map((diff) => (
            <button
              key={diff}
              onClick={() => { setSelectedDifficulty(diff); setCurrentPage(1); }}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${
                selectedDifficulty === diff
                  ? 'bg-[#3B82F6] text-white shadow-md'
                  : 'text-[#9CA3AF] hover:text-white'
              }`}
            >
              {diff}
            </button>
          ))}
        </div>
      </div>

      {/* Problems table */}
      <div className="bg-[#1F222A] border border-[#2B2F38] rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#181A20] text-[#9CA3AF] font-bold text-xs uppercase tracking-wider border-b border-[#2B2F38]">
                <th className="px-6 py-4 w-16 text-center">Status</th>
                <th className="px-6 py-4 cursor-pointer hover:text-white transition-colors" onClick={() => handleSort('title')}>
                  <div className="flex items-center gap-1.5">
                    <span>Problem</span>
                    <ArrowUpDown size={12} className="text-[#9CA3AF]" />
                  </div>
                </th>
                <th className="px-6 py-4 w-32 cursor-pointer hover:text-white transition-colors" onClick={() => handleSort('difficulty')}>
                  <div className="flex items-center gap-1.5">
                    <span>Difficulty</span>
                    <ArrowUpDown size={12} className="text-[#9CA3AF]" />
                  </div>
                </th>
                <th className="px-6 py-4 w-40 cursor-pointer hover:text-white transition-colors" onClick={() => handleSort('acceptance')}>
                  <div className="flex items-center gap-1.5">
                    <span>Acceptance %</span>
                    <ArrowUpDown size={12} className="text-[#9CA3AF]" />
                  </div>
                </th>
                <th className="px-6 py-4 w-36">Solved Count</th>
                <th className="px-6 py-4">Tags</th>
                {isTeacher && <th className="px-6 py-4 w-28 text-center">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#2B2F38]">
              {paginatedProblems.length > 0 ? (
                paginatedProblems.map((prob) => {
                  const status = getProblemStatus(prob.id);
                  const diffColor = 
                    prob.difficulty === 'Easy' ? 'bg-[#22C55E]/10 text-[#22C55E] border-[#22C55E]/20' :
                    prob.difficulty === 'Medium' ? 'bg-amber-500/10 text-amber-500 border-amber-500/20' :
                    'bg-rose-500/10 text-rose-500 border-rose-500/20';

                  return (
                    <tr 
                      key={prob.id}
                      onClick={() => navigate(isTeacher ? `/teacher/problems/${prob.id}/edit` : `/problems/${prob.id}`)}
                      className="hover:bg-[#181A20]/50 transition-all cursor-pointer group"
                    >
                      {/* Status */}
                      <td className="px-6 py-4 text-center">
                        {status === 'solved' ? (
                          <CheckCircle2 size={18} className="text-[#22C55E] mx-auto fill-[#22C55E]/10" title="Solved" />
                        ) : status === 'attempted' ? (
                          <HelpCircle size={18} className="text-amber-500 mx-auto fill-amber-500/10" title="Attempted" />
                        ) : (
                          <div className="w-4 h-4 border border-[#2B2F38] rounded-full mx-auto" title="Unattempted" />
                        )}
                      </td>

                      {/* Title */}
                      <td className="px-6 py-4">
                        <div>
                          <p className="font-semibold text-white group-hover:text-[#3B82F6] transition-all text-sm">{prob.title}</p>
                        </div>
                      </td>

                      {/* Difficulty */}
                      <td className="px-6 py-4">
                        <span className={`px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider rounded-lg border ${diffColor}`}>
                          {prob.difficulty}
                        </span>
                      </td>

                      {/* Acceptance % */}
                      <td className="px-6 py-4">
                        <span className="text-xs text-slate-350 font-mono font-medium">
                          {prob.acceptance_rate || 0}%
                        </span>
                      </td>

                      {/* Solved Count */}
                      <td className="px-6 py-4">
                        <span className="text-xs text-slate-355 font-mono font-medium">
                          {prob.solved_count || 0}
                        </span>
                      </td>

                      {/* Tags */}
                      <td className="px-6 py-4">
                        <div className="flex flex-wrap gap-1">
                          {prob.tags && prob.tags.length > 0 ? (
                            prob.tags.map((t, idx) => (
                              <span key={idx} className="px-2 py-0.5 text-[10px] bg-[#181A20] border border-[#2B2F38] text-[#9CA3AF] rounded-md font-medium capitalize">
                                {t}
                              </span>
                            ))
                          ) : (
                            <span className="text-xs text-[#2B2F38] font-bold">-</span>
                          )}
                        </div>
                      </td>

                      {/* Actions (Teacher Only) */}
                      {isTeacher && (
                        <td className="px-6 py-4 text-center">
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                navigate(`/teacher/problems/${prob.id}/edit`);
                              }}
                              className="p-1.5 bg-[#3B82F6]/10 hover:bg-[#3B82F6]/20 text-[#3B82F6] rounded border border-[#3B82F6]/20"
                              title="Edit Problem"
                            >
                              <Edit3 size={12} />
                            </button>
                            <button
                              onClick={(e) => handleDelete(prob.id, e)}
                              className="p-1.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 rounded border border-rose-500/20"
                              title="Delete Problem"
                            >
                              <Trash2 size={12} />
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={isTeacher ? 7 : 6} className="px-6 py-12 text-center text-sm text-[#9CA3AF]">
                    No problems found matching filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar */}
        {totalPages > 1 && (
          <div className="px-6 py-4 bg-[#181A20] border-t border-[#2B2F38] flex items-center justify-between">
            <span className="text-xs text-[#9CA3AF]">
              Showing <span className="text-white font-bold">{startIndex + 1}</span> to{' '}
              <span className="text-white font-bold">
                {Math.min(startIndex + itemsPerPage, filteredProblems.length)}
              </span>{' '}
              of <span className="text-white font-bold">{filteredProblems.length}</span> problems
            </span>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className="p-1.5 bg-[#1F222A] hover:bg-[#2B2F38] text-white border border-[#2B2F38] rounded-lg transition-colors disabled:opacity-30 disabled:pointer-events-none"
              >
                <ChevronLeft size={16} />
              </button>
              
              <div className="flex items-center gap-1">
                {Array.from({ length: totalPages }, (_, idx) => (
                  <button
                    key={idx + 1}
                    onClick={() => setCurrentPage(idx + 1)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                      currentPage === idx + 1
                        ? 'bg-[#3B82F6] text-white'
                        : 'bg-[#1F222A] hover:bg-[#2B2F38] text-[#9CA3AF] border border-[#2B2F38]'
                    }`}
                  >
                    {idx + 1}
                  </button>
                ))}
              </div>

              <button
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
                className="p-1.5 bg-[#1F222A] hover:bg-[#2B2F38] text-white border border-[#2B2F38] rounded-lg transition-colors disabled:opacity-30 disabled:pointer-events-none"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProblemsList;
