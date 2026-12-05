import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useSearchParams, Link } from 'react-router-dom';
import Editor from '@monaco-editor/react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { 
  Play, 
  Send, 
  Terminal as ConsoleIcon, 
  Code, 
  BookOpen, 
  Clock, 
  AlertTriangle, 
  CheckCircle2, 
  XCircle,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Copy,
  RotateCcw,
  Maximize2,
  Minimize2,
  List
} from 'lucide-react';

const BOILERPLATE = {

  python: `import sys

def solve():
    # Read all lines from standard input
    input_data = sys.stdin.read().strip().split('\\n')
    if not input_data or input_data[0] == '':
        return
        
    # Write your solution logic here
    # lines[0] contains inputs, lines[1] contains array, etc.
    # print("0 1")

if __name__ == '__main__':
    solve()`,

  cpp: `#include <iostream>
#include <vector>
#include <string>
#include <sstream>

using namespace std;

int main() {
    // Fast I/O
    ios_base::sync_with_stdio(false);
    cin.tie(NULL);
    
    // Write your solution logic here
    
    return 0;
}`,

  c: `#include <stdio.h>
#include <stdlib.h>
#include <string.h>

int main() {
    // Write your solution logic here
    
    return 0;
}`,

  java: `import java.util.*;
import java.io.*;

public class Solution {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        // Write your solution logic here
    }
}`
};

const ProblemIDE = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const contestId = searchParams.get('contestId');
  const { user, logout } = useAuth();

  const [problem, setProblem] = useState(null);
  const [allProblems, setAllProblems] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Tab states
  const [leftTab, setLeftTab] = useState('description'); // 'description', 'submissions'
  
  // Submissions lists
  const [submissionsList, setSubmissionsList] = useState([]);
  const [selectedSubmission, setSelectedSubmission] = useState(null);

  // Editor configuration
  const [language, setLanguage] = useState('python');
  const [code, setCode] = useState('');
  const [fontSize, setFontSize] = useState(14);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [copySuccess, setCopySuccess] = useState(false);
  
  // Console state
  const [consoleOutput, setConsoleOutput] = useState('');
  const [consoleError, setConsoleError] = useState('');
  
  // Grading execution states
  const [executing, setExecuting] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [verdictData, setVerdictData] = useState(null);
  const [hasRunCode, setHasRunCode] = useState(false);

  // Load Problem Details & All Problems list for Next/Prev navigation
  useEffect(() => {
    const fetchProblem = async () => {
      try {
        const res = await api.get(`/problems/${id}`);
        setProblem(res.data?.data || res.data);
        setCode(BOILERPLATE[language]);

        const resAll = await api.get('/problems');
        setAllProblems(resAll.data?.data || resAll.data || []);
      } catch (err) {
        console.error('Failed to load problem details:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchProblem();
  }, [id, language]);

  // Load user submissions
  const fetchSubmissions = async () => {
    if (!user) return;
    try {
      const res = await api.get('/submissions', { params: { problemId: id } });
      const payload = res.data?.data || res.data || [];
      const userSubs = payload.filter(s => s.user_id === user.id);
      setSubmissionsList(userSubs.sort((a, b) => new Date(b.submitted_at) - new Date(a.submitted_at)));
    } catch (err) {
      console.error('Failed to load submissions list:', err);
    }
  };

  useEffect(() => {
    if (leftTab === 'submissions') {
      fetchSubmissions();
    }
  }, [leftTab, id, user]);

  // Previous & Next Navigation Indices
  const currentIdx = allProblems.findIndex(p => p.id === Number(id) || p.id === id);
  const hasPrev = currentIdx > 0;
  const hasNext = currentIdx !== -1 && currentIdx < allProblems.length - 1;

  const navigateToProblem = (targetIndex) => {
    if (targetIndex >= 0 && targetIndex < allProblems.length) {
      const targetId = allProblems[targetIndex].id;
      navigate(`/problems/${targetId}${contestId ? `?contestId=${contestId}` : ''}`);
    }
  };

  const handleLanguageChange = (e) => {
    const selectedLang = e.target.value;
    setLanguage(selectedLang);
    setCode(BOILERPLATE[selectedLang]);
  };

  const handleResetCode = () => {
    if (window.confirm('Reset code editor to default compiler template?')) {
      setCode(BOILERPLATE[language]);
    }
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(code);
    setCopySuccess(true);
    setTimeout(() => setCopySuccess(false), 2000);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleRunCode = async () => {
    if (!code.trim()) return;
    setExecuting(true);
    setHasRunCode(true);
    setConsoleOutput('Compiling and running on sample case...');
    setConsoleError('');
    setVerdictData(null);

    try {
      const res = await api.post('/submit', {
        problemId: id,
        code,
        language,
        contestId,
        runOnly: true
      });

      if (!res || !res.data) {
        throw new Error("Empty response from judging server.");
      }

      const payload = res.data?.data || res.data;
      setVerdictData(payload);
      const { verdict, executionTime, passedTestCases, totalTestCases, failedTestCase } = payload;
      
      let resText = `Verdict: ${verdict}\nExecution Time: ${executionTime} ms\nPassed Cases: ${passedTestCases}/${totalTestCases}\n`;
      if (failedTestCase) {
        resText += `\n❌ Failed Case Index: ${failedTestCase.index}\nInput:\n${failedTestCase.input}\nExpected Output:\n${failedTestCase.expected}\nActual Output:\n${failedTestCase.actual}`;
      } else {
        resText += `\n🎉 All Sample Cases Passed!`;
      }
      setConsoleOutput(resText);
    } catch (err) {
      const errorObj = err.response?.data?.error;
      const errString = typeof errorObj === 'object' && errorObj !== null
        ? (errorObj.message || errorObj.details || errorObj.hint || JSON.stringify(errorObj))
        : (errorObj ? String(errorObj) : null);
      setConsoleError(err.response?.data?.message || errString || err.message || "Execution failed.");
    } finally {
      setExecuting(false);
    }
  };

  const handleSubmitCode = async () => {
    if (!code.trim()) return;
    setSubmitting(true);
    setHasRunCode(true);
    setVerdictData(null);
    setConsoleError('');
    setConsoleOutput('Executing code against public and hidden test cases...');

    try {
      const res = await api.post('/submit', {
        problemId: id,
        code,
        language,
        contestId
      });
      
      if (!res || !res.data) {
        throw new Error("Empty response from judging server.");
      }

      const payload = res.data?.data || res.data;
      setVerdictData(payload);
      
      let outText = `=== SUBMISSION JUDGE VERDICT ===\nVerdict: ${payload.verdict}\nExecution Time: ${payload.executionTime} ms\nPassed Test Cases: ${payload.passedTestCases}/${payload.totalTestCases}`;
      if (payload.failedTestCase) {
        outText += `\n\nFailed at Case #${payload.failedTestCase.index}\n`;
        outText += `Input Summary: ${payload.failedTestCase.input}\n`;
        outText += `Expected output: ${payload.failedTestCase.expected}\n`;
        outText += `Actual output: ${payload.failedTestCase.actual}\n`;
      }
      setConsoleOutput(outText);
      fetchSubmissions();
    } catch (err) {
      const errorObj = err.response?.data?.error;
      const errString = typeof errorObj === 'object' && errorObj !== null
        ? (errorObj.message || errorObj.details || errorObj.hint || JSON.stringify(errorObj))
        : (errorObj ? String(errorObj) : null);
      setConsoleError(err.response?.data?.message || errString || err.message || "Submission failed.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0F1117] flex flex-col items-center justify-center gap-3">
        <div className="w-12 h-12 border-4 border-[#3B82F6]/30 border-t-[#3B82F6] rounded-full animate-spin" />
        <p className="text-[#9CA3AF] text-sm font-semibold">Opening compiler sandbox workspace...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0F1117] text-[#FFFFFF] flex flex-col overflow-hidden font-sans">
      
      {/* Top Navigation Bar */}
      <header className="h-12 bg-[#181A20] border-b border-[#2B2F38] flex items-center justify-between px-6 select-none shrink-0 z-20">
        
        {/* Left: Exit Link, Problem List index, Previous, Next */}
        <div className="flex items-center gap-4">
          <Link 
            to={contestId ? `/contests/${contestId}` : '/problems'} 
            className="flex items-center gap-2 text-white hover:text-[#3B82F6] transition-colors font-bold text-sm"
          >
            <ArrowLeft size={16} />
            <span>Exit Arena</span>
          </Link>
          
          <span className="text-[#2B2F38] font-light">|</span>

          {/* Problem List view link */}
          <Link 
            to="/problems" 
            className="text-xs text-[#9CA3AF] hover:text-white flex items-center gap-1 font-semibold"
          >
            <List size={13} />
            <span>Problem List</span>
          </Link>

          <span className="text-[#2B2F38] font-light">|</span>

          {/* Previous / Next buttons */}
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => navigateToProblem(currentIdx - 1)}
              disabled={!hasPrev}
              className="p-1.5 bg-[#1F222A] hover:bg-[#2B2F38] text-white border border-[#2B2F38] rounded-lg transition-colors disabled:opacity-30 disabled:pointer-events-none"
              title="Previous Problem"
            >
              <ChevronLeft size={14} />
            </button>
            <button
              onClick={() => navigateToProblem(currentIdx + 1)}
              disabled={!hasNext}
              className="p-1.5 bg-[#1F222A] hover:bg-[#2B2F38] text-white border border-[#2B2F38] rounded-lg transition-colors disabled:opacity-30 disabled:pointer-events-none"
              title="Next Problem"
            >
              <ChevronRight size={14} />
            </button>
          </div>
        </div>

        {/* Center: Language selector, Run & Submit buttons */}
        <div className="flex items-center gap-3">
          {/* Language dropdown */}
          <select
            value={language}
            onChange={handleLanguageChange}
            className="px-2.5 py-1.5 bg-[#0F1117] hover:bg-[#1F222A] border border-[#2B2F38] rounded-lg text-[#9CA3AF] focus:outline-none focus:border-[#3B82F6] text-xs font-semibold cursor-pointer"
          >
            <option value="python">Python 3</option>
            <option value="cpp">C++ (GCC)</option>
            <option value="c">C (GCC)</option>
            <option value="java">Java (OpenJDK)</option>
          </select>

          {/* Run button */}
          <button
            onClick={handleRunCode}
            disabled={executing || submitting}
            className="flex items-center gap-1.5 py-1.5 px-4 bg-[#1F222A] hover:bg-[#2B2F38] border border-[#2B2F38] text-slate-300 rounded-lg text-xs font-bold transition-all disabled:opacity-50"
            title="Run code locally"
          >
            <Play size={12} className="fill-slate-300 text-slate-350" />
            <span>Run</span>
          </button>

          {/* Submit button */}
          <button
            onClick={handleSubmitCode}
            disabled={executing || submitting}
            className="flex items-center gap-1.5 py-1.5 px-4.5 bg-[#22C55E]/10 hover:bg-[#22C55E]/20 border border-[#22C55E]/30 text-[#22C55E] rounded-lg text-xs font-bold transition-all disabled:opacity-50"
            title="Submit to grader"
          >
            <Send size={12} />
            <span>Submit</span>
          </button>
        </div>

        {/* Right: User Avatar & Logout */}
        <div className="flex items-center gap-4">
          {user && (
            <div className="flex items-center gap-2">
              <span className="text-xs text-[#9CA3AF] font-bold">{user.name}</span>
              <img 
                src={user.avatar} 
                alt={user.name} 
                className="w-7 h-7 rounded-full border border-[#2B2F38] bg-[#0F1117]" 
              />
            </div>
          )}

          <span className="text-[#2B2F38] font-light">|</span>

          {/* Logout Button */}
          <button
            onClick={handleLogout}
            className="flex items-center gap-1 text-xs text-rose-400 hover:text-rose-300 font-bold transition-all"
            title="Sign out of platform"
          >
            <LogOut size={14} />
            <span>Logout</span>
          </button>
        </div>
      </header>

      {/* Workspace Area split */}
      <div className="flex-grow flex p-2 gap-2 overflow-hidden bg-[#0F1117] h-[calc(100vh-3rem)]">
        
        {/* Left Panel (Description & Submissions) */}
        <div className={`w-[42%] flex flex-col bg-[#1F222A] rounded-xl border border-[#2B2F38] overflow-hidden select-none transition-all duration-300 ${
          isFullscreen ? 'w-0 border-none opacity-0' : ''
        }`}>
          {/* Tab headers */}
          <div className="flex bg-[#181A20] border-b border-[#2B2F38] text-xs">
            {[
              { id: 'description', label: 'Description', icon: BookOpen },
              { id: 'submissions', label: 'Submissions', icon: Clock }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => {
                  setLeftTab(tab.id);
                  if (tab.id === 'submissions') {
                    setSelectedSubmission(null);
                  }
                }}
                className={`flex items-center gap-1.5 px-6 py-3 font-bold uppercase tracking-wide transition-all relative ${
                  leftTab === tab.id
                    ? 'text-[#3B82F6] border-b-2 border-b-[#3B82F6] bg-[#1F222A]'
                    : 'text-[#9CA3AF] hover:text-white hover:bg-zinc-800/20'
                }`}
              >
                <tab.icon size={13} />
                <span>{tab.label}</span>
              </button>
            ))}
          </div>

          {/* Tab contents */}
          <div className="flex-grow p-6 overflow-y-auto space-y-5 text-[13px] text-slate-300 select-text leading-relaxed">
            
            {leftTab === 'description' && (
              <>
                {/* Title */}
                <h3 className="text-xl font-bold text-white leading-tight">
                  {problem.title}
                </h3>

                {/* Badges row */}
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`px-2.5 py-0.5 text-[10px] rounded-full uppercase font-bold tracking-wider border ${
                    problem.difficulty === 'Easy' ? 'bg-[#22C55E]/10 text-[#22C55E] border-[#22C55E]/15' :
                    problem.difficulty === 'Medium' ? 'bg-amber-500/10 text-amber-550 border-amber-555/15' :
                    'bg-rose-500/10 text-rose-500 border-rose-555/15'
                  }`}>
                    {problem.difficulty}
                  </span>
                  
                  {problem.tags && problem.tags.map((t, i) => (
                    <span key={i} className="bg-[#0F1117] border border-[#2B2F38] text-[#9CA3AF] text-[10px] px-2.5 py-0.5 rounded-full font-medium capitalize">
                      {t}
                    </span>
                  ))}
                </div>

                {/* Problem Statement */}
                <div className="space-y-3.5 pt-2">
                  <p className="whitespace-pre-line leading-relaxed">{problem.description}</p>
                </div>

                {/* Input Format */}
                {problem.input_format && (
                  <div className="space-y-1.5">
                    <span className="block text-[10px] font-bold text-[#9CA3AF] uppercase tracking-wider">Input Format</span>
                    <p className="bg-[#0F1117]/85 p-3 rounded-lg border border-[#2B2F38] text-xs leading-relaxed text-slate-350">{problem.input_format}</p>
                  </div>
                )}

                {/* Output Format */}
                {problem.output_format && (
                  <div className="space-y-1.5">
                    <span className="block text-[10px] font-bold text-[#9CA3AF] uppercase tracking-wider">Output Format</span>
                    <p className="bg-[#0F1117]/85 p-3 rounded-lg border border-[#2B2F38] text-xs leading-relaxed text-slate-350">{problem.output_format}</p>
                  </div>
                )}

                {/* Constraints */}
                {problem.constraints && (
                  <div className="space-y-1.5">
                    <span className="block text-[10px] font-bold text-[#9CA3AF] uppercase tracking-wider">Constraints</span>
                    <pre className="bg-[#0F1117]/30 p-3 rounded-lg border border-[#2B2F38] text-[11px] font-mono text-slate-355 leading-relaxed overflow-x-auto">{problem.constraints}</pre>
                  </div>
                )}

                {/* Sample Case */}
                {problem.sample_input && (
                  <div className="space-y-4 pt-1">
                    <span className="block text-[10px] font-bold text-[#9CA3AF] uppercase tracking-wider">Example 1</span>
                    <div className="bg-[#0F1117]/60 border-l-2 border-l-[#2B2F38] p-4 rounded-lg font-mono text-xs text-slate-200 space-y-1.5 overflow-x-auto">
                      <p><span className="font-bold text-slate-500">Input:</span> {problem.sample_input}</p>
                      <p><span className="font-bold text-slate-500">Output:</span> {problem.sample_output}</p>
                      {problem.sample_explanation ? (
                        <p><span className="font-bold text-slate-500">Explanation:</span> {problem.sample_explanation}</p>
                      ) : (
                        <p><span className="font-bold text-slate-500">Explanation:</span> Code matches standard runtime validations.</p>
                      )}
                    </div>
                  </div>
                )}
              </>
            )}

            {/* Submissions list */}
            {leftTab === 'submissions' && !selectedSubmission && (
              <div className="space-y-4 animate-fadeIn">
                <div className="flex justify-between items-center pb-2.5 border-b border-[#2B2F38]">
                  <h4 className="font-bold text-white text-xs uppercase tracking-wider">My Submissions</h4>
                  <button 
                    onClick={fetchSubmissions}
                    className="text-[10px] text-[#3B82F6] hover:text-[#3B82F6]/80 font-bold uppercase tracking-wider"
                  >
                    Refresh
                  </button>
                </div>

                <div className="space-y-2.5">
                  {submissionsList.length > 0 ? (
                    submissionsList.map((sub) => {
                      let verdictColor = 'text-rose-500';
                      if (sub.verdict === 'Accepted') verdictColor = 'text-[#22C55E]';
                      else if (sub.verdict === 'Runtime Error') verdictColor = 'text-amber-500';
                      else if (sub.verdict === 'Compilation Error') verdictColor = 'text-yellow-500';
                      else if (sub.verdict === 'Time Limit Exceeded') verdictColor = 'text-orange-500';
                      
                      const dateText = new Date(sub.submitted_at).toLocaleString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      });

                      return (
                        <div 
                          key={sub.id}
                          onClick={() => setSelectedSubmission(sub)}
                          className="p-4 bg-[#0F1117]/60 hover:bg-[#0F1117] border border-[#2B2F38] rounded-xl cursor-pointer transition-all flex flex-col gap-2 select-none"
                        >
                          <div className="flex justify-between items-center">
                            <span className={`text-xs font-extrabold uppercase tracking-wider ${verdictColor}`}>
                              {sub.verdict}
                            </span>
                            <span className="text-[10px] text-[#9CA3AF]/60 font-mono">{dateText}</span>
                          </div>

                          <div className="grid grid-cols-4 text-[10px] text-[#9CA3AF] font-bold">
                            <div>Lang: <span className="text-white capitalize font-medium">{sub.language}</span></div>
                            <div>Time: <span className="text-white font-mono font-medium">{sub.execution_time}ms</span></div>
                            <div>Mem: <span className="text-white font-mono font-medium">{Math.round(sub.memory_usage / 10.24) / 100}MB</span></div>
                            <div className="text-right">Passed: <span className="text-white font-mono font-medium">{sub.passed_test_cases}/{sub.total_test_cases}</span></div>
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <div className="text-center py-12 text-xs text-[#9CA3AF]">
                      No submissions recorded for this problem yet.
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Submission Detail Subview */}
            {leftTab === 'submissions' && selectedSubmission && (
              <div className="space-y-5 animate-fadeIn">
                {/* Back button */}
                <button
                  onClick={() => setSelectedSubmission(null)}
                  className="flex items-center gap-1 text-xs text-[#9CA3AF] hover:text-white font-bold"
                >
                  <ChevronLeft size={14} />
                  <span>Back to Submissions</span>
                </button>

                {/* Verdict Banner */}
                <div className={`p-4 rounded-xl border flex items-center justify-between font-bold text-sm ${
                  selectedSubmission.verdict === 'Accepted' ? 'bg-[#22C55E]/10 border-[#22C55E]/20 text-[#22C55E]' :
                  selectedSubmission.verdict === 'Wrong Answer' ? 'bg-rose-500/10 border-rose-500/25 text-rose-500' :
                  selectedSubmission.verdict === 'Runtime Error' ? 'bg-amber-500/10 border-amber-500/25 text-amber-500' :
                  selectedSubmission.verdict === 'Compilation Error' ? 'bg-yellow-500/10 border-yellow-500/25 text-yellow-505' :
                  selectedSubmission.verdict === 'Time Limit Exceeded' ? 'bg-orange-500/10 border-orange-500/25 text-orange-500' :
                  'bg-[#3B82F6]/10 border-[#3B82F6]/20 text-[#3B82F6]'
                }`}>
                  <div className="flex items-center gap-2">
                    {selectedSubmission.verdict === 'Accepted' ? <CheckCircle2 size={16} /> : <XCircle size={16} />}
                    <span className="uppercase tracking-wider">{selectedSubmission.verdict}</span>
                  </div>
                  <span className="text-xs font-semibold">Passed: {selectedSubmission.passed_test_cases}/{selectedSubmission.total_test_cases}</span>
                </div>

                {/* Metrics Table */}
                <div className="grid grid-cols-2 gap-4 bg-[#0F1117]/80 p-4 rounded-xl border border-[#2B2F38] text-xs">
                  <div className="space-y-2">
                    <p className="text-[#9CA3AF] font-bold">Runtime: <span className="text-white font-mono font-bold">{selectedSubmission.execution_time} ms</span></p>
                    <p className="text-[#9CA3AF] font-bold">Memory Used: <span className="text-white font-mono font-bold">{Math.round(selectedSubmission.memory_usage / 10.24) / 100} MB</span></p>
                    <p className="text-[#9CA3AF] font-bold">Language: <span className="text-white font-bold capitalize font-mono">{selectedSubmission.language}</span></p>
                  </div>
                  <div className="space-y-2 text-right">
                    <p className="text-[#9CA3AF]/60">Date: <span className="text-slate-350 font-semibold">{new Date(selectedSubmission.submitted_at).toLocaleDateString()}</span></p>
                    <p className="text-[#9CA3AF]/60">Time: <span className="text-slate-355 font-semibold">{new Date(selectedSubmission.submitted_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span></p>
                  </div>
                </div>

                {/* Failed testcase details */}
                {selectedSubmission.failedTestCase || (verdictData?.submissionId === selectedSubmission.id && verdictData.failedTestCase) ? (
                  (() => {
                    const failedTc = selectedSubmission.failedTestCase || verdictData.failedTestCase;
                    return (
                      <div className="p-4 bg-rose-500/5 border border-rose-500/20 text-rose-500 rounded-xl space-y-3">
                        <div className="flex items-center gap-1.5 font-bold text-xs border-b border-rose-500/10 pb-1.5">
                          <AlertTriangle size={14} className="text-rose-500" />
                          <span>Execution Failure Details</span>
                        </div>
                        {failedTc.errorReason ? (
                          <div className="space-y-1">
                            <span className="block text-[10px] text-slate-500 uppercase tracking-widest font-semibold">Error Message:</span>
                            <pre className="text-rose-500 font-mono text-[11px] bg-[#0F1117] p-2.5 rounded border border-rose-500/10 overflow-x-auto leading-relaxed">
                              {failedTc.errorLine ? `[Line ${failedTc.errorLine}] ` : ''}
                              {failedTc.errorReason}
                            </pre>
                          </div>
                        ) : null}
                        {failedTc.input && !failedTc.errorReason ? (
                          <div className="space-y-2.5 text-[11px]">
                            <div>
                              <span className="block text-[10px] text-[#9CA3AF] uppercase tracking-widest font-semibold mb-0.5">Input:</span>
                              <pre className="p-2.5 bg-[#0F1117] border border-[#2B2F38] rounded font-mono text-slate-200 overflow-x-auto">{failedTc.input}</pre>
                            </div>
                            <div>
                              <span className="block text-[10px] text-[#9CA3AF] uppercase tracking-widest font-semibold mb-0.5">Expected Output:</span>
                              <pre className="p-2.5 bg-[#0F1117] border border-[#2B2F38] rounded font-mono text-slate-200 overflow-x-auto">{failedTc.expected}</pre>
                            </div>
                            <div>
                              <span className="block text-[10px] text-[#9CA3AF] uppercase tracking-widest font-semibold mb-0.5">Actual Output:</span>
                              <pre className="p-2.5 bg-[#0F1117] border border-[#2B2F38] rounded font-mono text-rose-450 overflow-x-auto">{failedTc.actual}</pre>
                            </div>
                          </div>
                        ) : null}
                      </div>
                    );
                  })()
                ) : null}

                {/* Code Body */}
                <div className="space-y-2">
                  <h4 className="font-bold text-white text-xs uppercase tracking-wider">Submitted Source Code</h4>
                  <pre className="p-4 bg-[#0F1117] border border-[#2B2F38] rounded-xl font-mono text-[11.5px] text-slate-350 overflow-x-auto max-h-72 leading-relaxed">
                    {selectedSubmission.code}
                  </pre>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Panel (Code Editor & Console) */}
        <div className="flex-grow flex flex-col gap-2 h-full overflow-hidden">
          
          {/* Editor Container */}
          <div className="flex-grow flex flex-col bg-[#1F222A] rounded-xl border border-[#2B2F38] overflow-hidden">
            {/* Editor Subheader select bar */}
            <div className="flex items-center justify-between px-4 py-2 border-b border-[#2B2F38] bg-[#181A20] shrink-0 text-xs select-none">
              <div className="flex items-center gap-3">
                <span className="text-[#22C55E] font-bold flex items-center gap-1">
                  <span>&lt;/&gt;</span>
                  <span>Code Workspace</span>
                </span>

                <span className="text-[#2B2F38]">|</span>

                {/* Font Size Selector */}
                <div className="flex items-center gap-1.5">
                  <span className="text-[#9CA3AF] text-[10px] font-semibold uppercase tracking-wider">Font:</span>
                  <select
                    value={fontSize}
                    onChange={(e) => setFontSize(Number(e.target.value))}
                    className="bg-[#0F1117] border border-[#2B2F38] px-2 py-0.5 rounded text-[10px] text-slate-300 font-bold"
                  >
                    <option value={12}>12px</option>
                    <option value={14}>14px</option>
                    <option value={16}>16px</option>
                    <option value={18}>18px</option>
                  </select>
                </div>

                <span className="text-[10px] text-[#9CA3AF]/40">Auto Save Enabled</span>
              </div>

              {/* Editor controls */}
              <div className="flex items-center gap-3.5 text-zinc-450">
                <button
                  onClick={handleCopyCode}
                  className="p-1 hover:bg-[#2B2F38] rounded text-[#9CA3AF] hover:text-white transition-colors"
                  title="Copy Code"
                >
                  <Copy size={13} />
                </button>

                <button 
                  onClick={handleResetCode} 
                  className="p-1 hover:bg-[#2B2F38] rounded text-[#9CA3AF] hover:text-white transition-colors" 
                  title="Reset Boilerplate"
                >
                  <RotateCcw size={13} />
                </button>

                <span className="text-[#2B2F38]">|</span>

                {/* Full Screen Toggle */}
                <button 
                  onClick={() => setIsFullscreen(!isFullscreen)}
                  className="p-1 hover:bg-[#2B2F38] rounded text-[#9CA3AF] hover:text-[#3B82F6] transition-colors"
                  title="Toggle Fullscreen Editor"
                >
                  {isFullscreen ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
                </button>
              </div>
            </div>

            {/* Monaco Editor frame */}
            <div className="flex-grow w-full bg-[#1e1e1e] overflow-hidden relative">
              {copySuccess && (
                <div className="absolute top-4 right-4 bg-[#22C55E] text-white text-[10px] px-2 py-1 rounded shadow-md z-10 font-bold animate-fadeIn">
                  Code copied to clipboard!
                </div>
              )}
              <Editor
                height="100%"
                language={language === 'cpp' || language === 'c' ? 'cpp' : language}
                theme="vs-dark"
                value={code}
                onChange={(val) => setCode(val)}
                options={{
                  fontSize: fontSize,
                  fontFamily: 'Fira Code, JetBrains Mono, Courier New, monospace',
                  minimap: { enabled: false },
                  scrollbar: { vertical: 'visible', horizontal: 'visible' },
                  automaticLayout: true,
                  folding: true,
                  padding: { top: 12, bottom: 12 }
                }}
              />
            </div>
          </div>

          {/* Console Output Panel */}
          <div className="h-56 flex flex-col bg-[#1F222A] rounded-xl border border-[#2B2F38] overflow-hidden shrink-0">
            {/* Header: Test Result Only */}
            <div className="flex border-b border-[#2B2F38] bg-[#181A20] px-6 py-2.5 shrink-0 text-xs select-none">
              <span className="text-white font-bold flex items-center gap-1.5">
                <span className="text-[#3B82F6] font-bold font-mono">&gt;_</span>
                <span>Test Result</span>
              </span>
            </div>

            {/* Content viewport: Result Only */}
            <div className="flex-grow p-4 bg-[#0F1117] overflow-y-auto text-xs font-mono select-text flex flex-col">
              {!hasRunCode ? (
                /* Centered placeholder text */
                <div className="flex-grow flex items-center justify-center text-[#9CA3AF]/40 font-semibold text-sm">
                  You must run your code first
                </div>
              ) : (
                <div className="space-y-4">
                  {verdictData ? (
                    <div className="space-y-4 animate-fadeIn select-text text-slate-350">
                      {/* Verdict Banner */}
                      <div className={`p-4 rounded-xl border flex items-center justify-between font-bold text-sm ${
                        verdictData.verdict === 'Accepted' ? 'bg-[#22C55E]/10 border-[#22C55E]/20 text-[#22C55E]' :
                        verdictData.verdict === 'Wrong Answer' ? 'bg-rose-500/10 border-rose-500/25 text-rose-500' :
                        verdictData.verdict === 'Runtime Error' ? 'bg-amber-500/10 border-amber-500/25 text-amber-500' :
                        verdictData.verdict === 'Compilation Error' ? 'bg-yellow-500/10 border-yellow-500/25 text-yellow-550' :
                        verdictData.verdict === 'Time Limit Exceeded' ? 'bg-orange-500/10 border-orange-500/25 text-orange-500' :
                        'bg-[#3B82F6]/10 border-[#3B82F6]/20 text-[#3B82F6]'
                      }`}>
                        <div className="flex items-center gap-2">
                          {verdictData.verdict === 'Accepted' ? <CheckCircle2 size={16} /> : <XCircle size={16} />}
                          <span className="uppercase tracking-wider font-extrabold">{verdictData.verdict}</span>
                        </div>
                        <span className="text-xs font-semibold">Passed: {verdictData.passedTestCases}/{verdictData.totalTestCases} cases</span>
                      </div>

                      {/* Performance Metrics Grid */}
                      <div className="grid grid-cols-3 gap-2 bg-[#1F222A] p-3.5 rounded-xl border border-[#2B2F38] text-[11px] font-bold text-[#9CA3AF]">
                        <div>Execution Time: <span className="text-white font-mono font-medium block mt-0.5">{verdictData.executionTime} ms</span></div>
                        <div>Memory Used: <span className="text-white font-mono font-medium block mt-0.5">{Math.round(verdictData.memoryUsage * 10) / 10} MB</span></div>
                        <div className="text-right">Passed: <span className="text-white font-mono font-medium block mt-0.5">{verdictData.passedTestCases} / {verdictData.totalTestCases}</span></div>
                      </div>

                      {/* Case breakdown if loaded */}
                      {verdictData.testCaseResults && (
                        <div className="space-y-1.5 pt-1">
                          <span className="block text-[10px] font-bold text-[#9CA3AF] uppercase tracking-wider">Test Cases Breakdown</span>
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                            {verdictData.testCaseResults.map((tc, idx) => (
                              <div 
                                key={idx}
                                className={`p-2 rounded-lg border text-center font-bold text-[11px] flex flex-col justify-center gap-0.5 ${
                                  tc.verdict === 'Accepted'
                                    ? 'bg-[#22C55E]/5 border-[#22C55E]/20 text-[#22C55E]'
                                    : tc.verdict === 'Wrong Answer'
                                    ? 'bg-rose-500/5 border-rose-500/20 text-rose-550'
                                    : 'bg-orange-500/5 border-orange-500/20 text-orange-500'
                                }`}
                              >
                                <span className="text-[9px] text-[#9CA3AF] font-medium">Case {tc.index}</span>
                                <span className="truncate">{tc.verdict === 'Accepted' ? 'Passed' : tc.verdict}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Compilation Error Panel */}
                      {verdictData.verdict === 'Compilation Error' && verdictData.failedTestCase && (
                        <div className="p-4 bg-yellow-500/5 border border-yellow-500/20 text-yellow-500 rounded-xl space-y-3">
                          <div className="flex items-center gap-1.5 font-bold text-xs border-b border-yellow-500/10 pb-1.5">
                            <AlertTriangle size={14} className="text-yellow-500" />
                            <span>Compilation Details</span>
                          </div>
                          <div className="grid grid-cols-3 text-[10px] text-[#9CA3AF] font-bold">
                            <div>File: <span className="text-white font-mono">{verdictData.failedTestCase.fileName || 'solution.cpp'}</span></div>
                            {verdictData.failedTestCase.errorLine && <div>Line: <span className="text-white font-mono">{verdictData.failedTestCase.errorLine}</span></div>}
                            {verdictData.failedTestCase.errorColumn && <div>Column: <span className="text-white font-mono">{verdictData.failedTestCase.errorColumn}</span></div>}
                          </div>
                          <div>
                            <span className="block text-[10px] text-slate-500 uppercase tracking-widest font-semibold mb-1">Compiler Output:</span>
                            <pre className="p-3 bg-[#0F1117] border border-zinc-800 rounded-lg text-rose-500 font-mono text-[11px] overflow-x-auto leading-relaxed max-h-48">
                              {verdictData.failedTestCase.actual}
                            </pre>
                          </div>
                          {verdictData.failedTestCase.suggestion && (
                            <div className="bg-[#0F1117] p-3 rounded-lg border border-yellow-500/10">
                              <span className="block text-[10px] text-[#9CA3AF] uppercase tracking-wider font-bold mb-0.5">Suggestion:</span>
                              <p className="text-xs text-slate-200">{verdictData.failedTestCase.suggestion}</p>
                            </div>
                          )}
                        </div>
                      )}

                      {/* Runtime Error Panel */}
                      {verdictData.verdict === 'Runtime Error' && verdictData.failedTestCase && (
                        <div className="p-4 bg-rose-500/5 border border-rose-500/20 text-rose-500 rounded-xl space-y-3">
                          <div className="flex items-center gap-1.5 font-bold text-xs border-b border-rose-500/10 pb-1.5">
                            <AlertTriangle size={14} className="text-rose-500" />
                            <span>Runtime Error Details</span>
                          </div>
                          {verdictData.failedTestCase.errorLine && (
                            <div className="text-[10px] text-[#9CA3AF] font-bold">
                              Line: <span className="text-white font-mono">{verdictData.failedTestCase.errorLine}</span>
                            </div>
                          )}
                          <div>
                            <span className="block text-[10px] text-slate-500 uppercase tracking-widest font-semibold mb-1">Stack Trace:</span>
                            <pre className="p-3 bg-[#0F1117] border border-zinc-800 rounded-lg text-rose-450 font-mono text-[11px] overflow-x-auto leading-relaxed max-h-48">
                              {verdictData.failedTestCase.actual}
                            </pre>
                          </div>
                          {verdictData.failedTestCase.suggestion && (
                            <div className="bg-[#0F1117] p-3 rounded-lg border border-rose-500/10">
                              <span className="block text-[10px] text-[#9CA3AF] uppercase tracking-wider font-bold mb-0.5">Suggestion:</span>
                              <p className="text-xs text-slate-200">{verdictData.failedTestCase.suggestion}</p>
                            </div>
                          )}
                        </div>
                      )}

                      {/* Wrong Answer Details */}
                      {verdictData?.verdict === 'Wrong Answer' && verdictData?.failedTestCase && (
                        <div className="p-4 bg-rose-500/5 border border-rose-500/20 text-rose-500 rounded-xl space-y-3">
                          <div className="flex items-center gap-1.5 font-bold text-xs border-b border-rose-500/10 pb-1.5">
                            <XCircle size={14} className="text-rose-500" />
                            <span>Wrong Answer on Case #{verdictData?.failedTestCase?.index}</span>
                          </div>
                          {verdictData?.failedTestCase?.input && (
                            <div className="space-y-2.5 text-[11px]">
                              <div>
                                <span className="block text-[10px] text-[#9CA3AF] uppercase tracking-widest font-semibold mb-0.5">Input:</span>
                                <pre className="p-2.5 bg-[#0F1117] border border-[#2B2F38] rounded font-mono text-slate-200 overflow-x-auto">{verdictData?.failedTestCase?.input}</pre>
                              </div>
                              <div>
                                <span className="block text-[10px] text-[#9CA3AF] uppercase tracking-widest font-semibold mb-0.5">Expected Output:</span>
                                <pre className="p-2.5 bg-[#0F1117] border border-[#2B2F38] rounded font-mono text-slate-200 overflow-x-auto">{verdictData?.failedTestCase?.expected}</pre>
                              </div>
                              <div>
                                <span className="block text-[10px] text-[#9CA3AF] uppercase tracking-widest font-semibold mb-0.5">Your Output:</span>
                                <pre className="p-2.5 bg-[#0F1117] border border-[#2B2F38] rounded font-mono text-rose-450 overflow-x-auto">{verdictData?.failedTestCase?.actual}</pre>
                              </div>
                            </div>
                          )}
                        </div>
                      )}

                      {/* Time Limit Exceeded details */}
                      {verdictData.verdict === 'Time Limit Exceeded' && (
                        <div className="p-4 bg-orange-500/5 border border-orange-500/20 text-orange-500 rounded-xl space-y-2">
                          <div className="flex items-center gap-1.5 font-bold text-xs border-b border-orange-500/10 pb-1.5">
                            <Clock size={14} className="text-orange-500" />
                            <span>Time Limit Exceeded</span>
                          </div>
                          <div className="text-xs space-y-1">
                            <p>Execution Time: <span className="font-mono text-white font-bold">{verdictData.executionTime} ms</span></p>
                            <p>Time Limit: <span className="font-mono text-white font-bold">{problem ? problem.time_limit : 2000} ms</span></p>
                          </div>
                        </div>
                      )}

                      {/* Memory Limit Exceeded details */}
                      {verdictData.verdict === 'Memory Limit Exceeded' && (
                        <div className="p-4 bg-[#3B82F6]/5 border border-[#3B82F6]/20 text-[#3B82F6] rounded-xl space-y-2">
                          <div className="flex items-center gap-1.5 font-bold text-xs border-b border-[#3B82F6]/10 pb-1.5">
                            <AlertTriangle size={14} className="text-[#3B82F6]" />
                            <span>Memory Limit Exceeded</span>
                          </div>
                          <div className="text-xs space-y-1">
                            <p>Memory Used: <span className="font-mono text-white font-bold">{Math.round(verdictData.memoryUsage * 10) / 10} MB</span></p>
                            <p>Memory Limit: <span className="font-mono text-white font-bold">{problem ? problem.memory_limit : 256} MB</span></p>
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    consoleError ? (
                      <pre className="text-rose-500 whitespace-pre-wrap">
                        {typeof consoleError === 'object' && consoleError !== null
                          ? (consoleError.message || consoleError.details || consoleError.hint || JSON.stringify(consoleError))
                          : String(consoleError)}
                      </pre>
                    ) : (
                      <pre className="text-slate-355 whitespace-pre-wrap leading-relaxed">{consoleOutput || 'Click "Run" to test your solution against sample case.'}</pre>
                    )
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProblemIDE;
