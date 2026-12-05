import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { 
  History, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  Cpu, 
  Calendar,
  ChevronRight,
  AlertCircle,
  Search,
  Filter,
  Eye,
  X
} from 'lucide-react';

const SubmissionsList = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [submissions, setSubmissions] = useState([]);
  const [problems, setProblems] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Filtering & Modal States
  const [studentSearch, setStudentSearch] = useState('');
  const [problemFilter, setProblemFilter] = useState('');
  const [verdictFilter, setVerdictFilter] = useState('');
  const [selectedSub, setSelectedSub] = useState(null);

  const isTeacher = user?.role === 'Teacher' || user?.role === 'Admin';

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch submissions
        const resSubs = await api.get('/submissions');
        const submissionsArray = resSubs.data?.data || resSubs.data;
        setSubmissions(Array.isArray(submissionsArray) ? submissionsArray : []);

        if (isTeacher) {
          // Fetch problems for dropdown filter
          const resProblems = await api.get('/problems');
          const problemsArray = resProblems.data?.data || resProblems.data;
          setProblems(Array.isArray(problemsArray) ? problemsArray : []);
        }
      } catch (err) {
        console.error('Failed to load submissions workspace data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [isTeacher]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[70vh] gap-3">
        <div className="w-12 h-12 border-4 border-[#3B82F6]/30 border-t-[#3B82F6] rounded-full animate-spin" />
        <p className="text-[#9CA3AF] text-sm font-semibold">Retrieving grading records...</p>
      </div>
    );
  }

  // Frontend filter logic
  const filteredSubmissions = submissions.filter(sub => {
    // 1. Student Search Filter (name or email)
    if (isTeacher && studentSearch.trim() !== '') {
      const query = studentSearch.toLowerCase();
      const nameMatch = sub.user_name && sub.user_name.toLowerCase().includes(query);
      const emailMatch = sub.user_email && sub.user_email.toLowerCase().includes(query);
      if (!nameMatch && !emailMatch) return false;
    }

    // 2. Problem Dropdown Filter
    if (problemFilter !== '') {
      if (sub.problem_id !== problemFilter) return false;
    }



    // 4. Verdict Dropdown Filter
    if (verdictFilter !== '') {
      if (sub.verdict !== verdictFilter) return false;
    }

    return true;
  });

  return (
    <div className="space-y-6 animate-fadeIn text-white">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white flex items-center gap-2">
            <History size={24} className="text-[#3B82F6]" />
            <span>{isTeacher ? 'Student Submissions Roster' : 'My Submission History'}</span>
          </h2>
          <p className="text-sm text-[#9CA3AF]">
            {isTeacher 
              ? 'Monitor user submission timelines, review code outputs, and inspect testcase verdicts.' 
              : 'Review all your previous compiler attempts, grading verdicts, and execution efficiency.'}
          </p>
        </div>
      </div>

      {/* Filters (Teacher Only) */}
      {isTeacher && (
        <div className="bg-[#1F222A] border border-[#2B2F38] p-5 rounded-2xl grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 shadow-md">
          {/* Student Search */}
          <div className="relative">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-[#9CA3AF]/60 pointer-events-none">
              <Search size={14} />
            </span>
            <input
              type="text"
              placeholder="Search student..."
              value={studentSearch}
              onChange={(e) => setStudentSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-[#0F1117] border border-[#2B2F38] rounded-xl text-xs text-white focus:outline-none focus:border-[#3B82F6] transition-all"
            />
          </div>

          {/* Problem Dropdown */}
          <div className="relative">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-[#9CA3AF]/60 pointer-events-none">
              <Filter size={14} />
            </span>
            <select
              value={problemFilter}
              onChange={(e) => setProblemFilter(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-[#0F1117] border border-[#2B2F38] rounded-xl text-xs text-[#9CA3AF] focus:outline-none focus:border-[#3B82F6] transition-all cursor-pointer"
            >
              <option value="">All Problems</option>
              {problems.map((p) => (
                <option key={p.id} value={p.id}>{p.title}</option>
              ))}
            </select>
          </div>

          {/* Verdict Dropdown */}
          <div className="relative">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-[#9CA3AF]/60 pointer-events-none">
              <Filter size={14} />
            </span>
            <select
              value={verdictFilter}
              onChange={(e) => setVerdictFilter(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-[#0F1117] border border-[#2B2F38] rounded-xl text-xs text-[#9CA3AF] focus:outline-none focus:border-[#3B82F6] transition-all cursor-pointer"
            >
              <option value="">All Verdicts</option>
              <option value="Accepted">Accepted</option>
              <option value="Wrong Answer">Wrong Answer</option>
              <option value="Runtime Error">Runtime Error</option>
              <option value="Time Limit Exceeded">Time Limit Exceeded</option>
              <option value="Compilation Error">Compilation Error</option>
            </select>
          </div>
        </div>
      )}

      {/* Submissions Roster */}
      <div className="bg-[#1F222A] border border-[#2B2F38] rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#181A20] text-[#9CA3AF] font-bold text-xs uppercase tracking-wider border-b border-[#2B2F38]">
                {isTeacher && <th className="px-6 py-4">Student</th>}
                <th className="px-6 py-4">Challenge / Problem</th>
                <th className="px-6 py-4 w-44">Verdict</th>
                <th className="px-6 py-4 w-32">Language</th>
                <th className="px-6 py-4 w-36">Execution Time</th>
                <th className="px-6 py-4 w-36">Memory Load</th>
                <th className="px-6 py-4 w-48">Submitted At</th>
                <th className="px-6 py-4 w-24 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#2B2F38]">
              {filteredSubmissions.length > 0 ? (
                filteredSubmissions.map((sub, idx) => {
                  const isAccepted = sub.verdict === 'Accepted';
                  const verdictColor = 
                    sub.verdict === 'Accepted' ? 'bg-[#22C55E]/10 text-[#22C55E] border-[#22C55E]/20' :
                    sub.verdict === 'Wrong Answer' ? 'bg-rose-500/10 text-rose-500 border-rose-500/20' :
                    'bg-amber-500/10 text-amber-500 border-amber-500/20';

                  const dateFormatted = new Date(sub.submitted_at).toLocaleString();

                  return (
                    <tr 
                      key={sub.id || idx}
                      onClick={() => !isTeacher && navigate(`/problems/${sub.problem_id}`)}
                      className={`hover:bg-[#181A20]/40 transition-all ${!isTeacher ? 'cursor-pointer' : ''}`}
                    >
                      {/* Student Info (Teacher Only) */}
                      {isTeacher && (
                        <td className="px-6 py-4 select-text">
                          <p className="font-semibold text-white text-xs">{sub.user_name}</p>
                          <span className="text-[10px] text-[#9CA3AF]">{sub.user_email}</span>
                        </td>
                      )}

                      {/* Problem Title */}
                      <td className="px-6 py-4 font-semibold text-slate-200 text-xs">
                        {sub.problem_title || 'Coding Challenge'}
                      </td>

                      {/* Verdict */}
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-lg border ${verdictColor}`}>
                          {isAccepted ? (
                            <CheckCircle2 size={11} className="fill-[#22C55E]/10" />
                          ) : (
                            <XCircle size={11} className="fill-rose-500/10" />
                          )}
                          <span>{sub.verdict}</span>
                        </span>
                      </td>

                      {/* Language */}
                      <td className="px-6 py-4">
                        <span className="text-xs text-slate-400 capitalize font-medium">
                          {sub.language}
                        </span>
                      </td>

                      {/* Time */}
                      <td className="px-6 py-4">
                        <span className="flex items-center gap-1.5 text-xs text-slate-400">
                          <Clock size={13} className="text-[#9CA3AF]/60" />
                          {sub.execution_time} ms
                        </span>
                      </td>

                      {/* Memory */}
                      <td className="px-6 py-4">
                        <span className="flex items-center gap-1.5 text-xs text-slate-400 font-mono">
                          <Cpu size={13} className="text-[#9CA3AF]/60" />
                          {Math.round(sub.memory_usage / 10.24) / 100} MB
                        </span>
                      </td>

                      {/* Timestamp */}
                      <td className="px-6 py-4 text-xs text-slate-500">
                        <span className="flex items-center gap-1.5">
                          <Calendar size={13} className="text-[#9CA3AF]/40" />
                          {dateFormatted}
                        </span>
                      </td>

                      {/* Action */}
                      <td className="px-6 py-4 text-center">
                        {isTeacher ? (
                          <button
                            onClick={() => setSelectedSub(sub)}
                            className="flex items-center gap-1 px-3 py-1 bg-[#3B82F6]/10 hover:bg-[#3B82F6]/25 border border-[#3B82F6]/30 text-[#3B82F6] rounded-xl text-[10px] font-semibold transition-all shadow-sm"
                            title="Inspect Code"
                          >
                            <Eye size={12} />
                            <span>View Code</span>
                          </button>
                        ) : (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              navigate(`/problems/${sub.problem_id}`);
                            }}
                            className="p-1 bg-[#181A20] hover:bg-[#3B82F6] hover:text-white text-[#9CA3AF] rounded transition-all"
                          >
                            <ChevronRight size={14} />
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td 
                    colSpan={isTeacher ? 8 : 7} 
                    className="px-6 py-12 text-center text-xs text-[#9CA3AF] flex flex-col items-center gap-2 justify-center"
                  >
                    <AlertCircle size={20} className="text-[#9CA3AF]/40" />
                    <span>No submissions history matched the active filters.</span>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Code Inspector Modal (Teacher Only) */}
      {isTeacher && selectedSub && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="w-full max-w-3xl bg-[#1F222A] border border-[#2B2F38] rounded-2xl flex flex-col max-h-[85vh] shadow-2xl relative overflow-hidden">
            {/* Header border stripe */}
            <div className="absolute top-0 left-0 right-0 h-1 bg-[#3B82F6]" />
            
            {/* Modal Header */}
            <div className="px-6 py-5 border-b border-[#2B2F38] flex justify-between items-center bg-[#181A20]">
              <div className="space-y-1">
                <h3 className="font-extrabold text-white text-base flex items-center gap-2">
                  <span>Code Inspector</span>
                  <span className="text-xs text-[#9CA3AF] font-normal">/</span>
                  <span className="text-xs font-semibold text-[#3B82F6]">{selectedSub.problem_title}</span>
                </h3>
                <p className="text-[11px] text-[#9CA3AF]">
                  Submitted by <span className="text-slate-200 font-semibold">{selectedSub.user_name}</span> ({selectedSub.user_email})
                </p>
              </div>
              <button 
                onClick={() => setSelectedSub(null)} 
                className="p-1.5 hover:bg-[#1F222A] text-[#9CA3AF] hover:text-white rounded-lg transition-all"
              >
                <X size={18} />
              </button>
            </div>
            
            {/* Code Body Container */}
            <div className="p-6 overflow-y-auto flex-grow bg-[#0F1117]/60 space-y-5">
              <div className="relative select-text">
                <pre className="bg-[#0F1117] p-5 rounded-xl border border-[#2B2F38] overflow-x-auto text-slate-300 font-mono text-xs leading-relaxed max-h-[50vh]">
                  <code>{selectedSub.code}</code>
                </pre>
              </div>

              {/* Execution details */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2">
                <div className="bg-[#181A20] border border-[#2B2F38] p-3 rounded-xl">
                  <span className="text-[10px] text-[#9CA3AF] uppercase font-bold block">Language</span>
                  <span className="text-xs font-bold text-white capitalize">{selectedSub.language}</span>
                </div>
                <div className="bg-[#181A20] border border-[#2B2F38] p-3 rounded-xl">
                  <span className="text-[10px] text-[#9CA3AF] uppercase font-bold block">Verdict</span>
                  <span className={`text-xs font-extrabold uppercase ${
                    selectedSub.verdict === 'Accepted' ? 'text-[#22C55E]' : 'text-rose-500'
                  }`}>{selectedSub.verdict}</span>
                </div>
                <div className="bg-[#181A20] border border-[#2B2F38] p-3 rounded-xl">
                  <span className="text-[10px] text-[#9CA3AF] uppercase font-bold block">Execution Time</span>
                  <span className="text-xs font-bold text-white">{selectedSub.execution_time} ms</span>
                </div>
                <div className="bg-[#181A20] border border-[#2B2F38] p-3 rounded-xl">
                  <span className="text-[10px] text-[#9CA3AF] uppercase font-bold block">Memory Load</span>
                  <span className="text-xs font-bold text-white">{Math.round(selectedSub.memory_usage / 10.24) / 100} MB</span>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 bg-[#181A20] border-t border-[#2B2F38] flex justify-end">
              <button 
                onClick={() => setSelectedSub(null)}
                className="px-5 py-2 bg-[#1F222A] hover:bg-[#2B2F38] text-white rounded-xl text-xs font-bold transition-all border border-[#2B2F38]"
              >
                Close Inspector
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SubmissionsList;
