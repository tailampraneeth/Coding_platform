import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { 
  Plus, 
  Sparkles, 
  Trash2, 
  ArrowLeft, 
  Save, 
  AlertCircle, 
  Database,
  Eye,
  EyeOff,
  Code
} from 'lucide-react';

const ProblemCreator = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = !!id;

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [difficulty, setDifficulty] = useState('Easy');
  const [constraints, setConstraints] = useState('');
  const [inputFormat, setInputFormat] = useState('');
  const [outputFormat, setOutputFormat] = useState('');
  const [sampleInput, setSampleInput] = useState('');
  const [sampleOutput, setSampleOutput] = useState('');
  const [timeLimit, setTimeLimit] = useState(2000);
  const [memoryLimit, setMemoryLimit] = useState(256);
  const [tagsInput, setTagsInput] = useState('');
  
  // Test cases list
  const [testCases, setTestCases] = useState([
    { input: '', expected_output: '', is_hidden: false }
  ]);

  // Loading/submitting states
  const [loading, setLoading] = useState(false);
  const [generatingAi, setGeneratingAi] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isEdit) {
      const loadProblem = async () => {
        setLoading(true);
        try {
          const res = await api.get(`/problems/${id}`);
          const p = res.data?.data || res.data;
          setTitle(p.title);
          setDescription(p.description);
          setDifficulty(p.difficulty);
          setConstraints(p.constraints || '');
          setInputFormat(p.input_format || '');
          setOutputFormat(p.output_format || '');
          setSampleInput(p.sample_input || '');
          setSampleOutput(p.sample_output || '');
          setTimeLimit(p.time_limit || 2000);
          setMemoryLimit(p.memory_limit || 256);
          setTagsInput(p.tags ? p.tags.join(', ') : '');

          if (p.testCases && p.testCases.length > 0) {
            setTestCases(p.testCases);
          } else if (p.sample_test_cases && p.sample_test_cases.length > 0) {
            setTestCases(p.sample_test_cases.map(tc => ({
              input: tc.input,
              expected_output: tc.expected_output,
              is_hidden: false
            })));
          }
        } catch (err) {
          console.error('Failed to load problem for edit:', err);
        } finally {
          setLoading(false);
        }
      }
      loadProblem();
    }
  }, [id, isEdit]);

  const handleAddTestCase = () => {
    setTestCases([...testCases, { input: '', expected_output: '', is_hidden: false }]);
  };

  const handleRemoveTestCase = (index) => {
    if (testCases.length === 1) return;
    setTestCases(testCases.filter((_, idx) => idx !== index));
  };

  const handleTestCaseChange = (index, field, value) => {
    const updated = [...testCases];
    updated[index][field] = value;
    setTestCases(updated);
  };

  const handleGenerateWithAi = async () => {
    if (!title || !description) {
      alert('Please fill in the Problem Title and Description first, so the AI can understand the scope.');
      return;
    }

    setGeneratingAi(true);
    try {
      const res = await api.post('/ai/generate-testcases', {
        title,
        description,
        constraints,
        difficulty
      });

      const aiCases = res.data.testCases.map(tc => ({
        input: tc.input,
        expected_output: tc.expected_output,
        is_hidden: tc.is_hidden,
        type: tc.type // for UI annotation
      }));

      // Append generated test cases, removing empty ones
      const filteredExisting = testCases.filter(tc => tc.input.trim() || tc.expected_output.trim());
      setTestCases([...filteredExisting, ...aiCases]);
    } catch (err) {
      alert('AI Generator failed: ' + (err.response?.data?.error || err.message));
    } finally {
      setGeneratingAi(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title || !description || !difficulty) {
      alert('Title, description and difficulty are required.');
      return;
    }

    // Clean test cases
    const cleanedCases = testCases.filter(tc => tc.input.trim() !== '' && tc.expected_output.trim() !== '');
    if (cleanedCases.length === 0) {
      alert('Please provide at least one valid test case (input & expected output).');
      return;
    }

    setSaving(true);
    const problemData = {
      title,
      description,
      difficulty,
      constraints,
      input_format: inputFormat,
      output_format: outputFormat,
      sample_input: sampleInput,
      sample_output: sampleOutput,
      time_limit: Number(timeLimit),
      memory_limit: Number(memoryLimit),
      tags: tagsInput.split(',').map(t => t.trim()).filter(t => t !== ''),
      testCases: cleanedCases
    };

    try {
      if (isEdit) {
        await api.put(`/problems/${id}`, problemData);
        alert('Problem updated successfully!');
      } else {
        await api.post('/problems', problemData);
        alert('Problem created successfully!');
      }
      navigate('/problems');
    } catch (err) {
      alert('Failed to save problem: ' + (err.response?.data?.error || err.message));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[70vh] gap-3">
        <div className="w-12 h-12 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin" />
        <p className="text-slate-400 text-sm font-semibold">Loading problem editor environment...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12 animate-fadeIn">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate('/problems')}
          className="p-2 hover:bg-slate-900 text-slate-400 hover:text-white rounded-lg transition-all"
        >
          <ArrowLeft size={16} />
        </button>
        <div>
          <h2 className="text-2xl font-bold text-white">
            {isEdit ? 'Edit Problem Workspace' : 'Create Coding Problem'}
          </h2>
          <p className="text-sm text-slate-400">
            {isEdit ? 'Modify your assignment definitions and test suites.' : 'Create a new algorithmic challenge for your student dashboard.'}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Left Side: General Form Inputs */}
        <div className="lg:col-span-2 space-y-6">
          {/* Card: Core metadata */}
          <div className="glass-panel border-slate-850 p-6 rounded-2xl space-y-4">
            <h3 className="font-bold text-white text-sm border-b border-slate-850 pb-2.5 flex items-center gap-2">
              <Code size={16} className="text-indigo-400" />
              <span>Problem Definitions</span>
            </h3>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Problem Title</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Two Sum, Reverse Linked List..."
                  className="w-full px-4 py-2.5 bg-slate-950/60 border border-slate-800 rounded-lg text-sm text-slate-200 placeholder-slate-650 focus:outline-none focus:border-indigo-500 transition-all"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Problem Description</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Write a clear statement. Include example logic and expected runtime complexity."
                  rows={6}
                  className="w-full px-4 py-2.5 bg-slate-950/60 border border-slate-800 rounded-lg text-sm text-slate-200 placeholder-slate-650 focus:outline-none focus:border-indigo-500 transition-all resize-y"
                  required
                />
              </div>
            </div>
          </div>

          {/* Card: Formats & Constraints */}
          <div className="glass-panel border-slate-850 p-6 rounded-2xl space-y-4">
            <h3 className="font-bold text-white text-sm border-b border-slate-850 pb-2.5 flex items-center gap-2">
              <Database size={16} className="text-indigo-400" />
              <span>Formats, Samples & Constraints</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Input Format</label>
                <textarea
                  value={inputFormat}
                  onChange={(e) => setInputFormat(e.target.value)}
                  placeholder="e.g. First line contains size N, second line has N integers..."
                  rows={3}
                  className="w-full px-4 py-2 bg-slate-950/60 border border-slate-800 rounded-lg text-xs text-slate-200 placeholder-slate-650 focus:outline-none focus:border-indigo-500 transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Output Format</label>
                <textarea
                  value={outputFormat}
                  onChange={(e) => setOutputFormat(e.target.value)}
                  placeholder="e.g. Return indices separated by a single space..."
                  rows={3}
                  className="w-full px-4 py-2 bg-slate-950/60 border border-slate-800 rounded-lg text-xs text-slate-200 placeholder-slate-650 focus:outline-none focus:border-indigo-500 transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Constraints</label>
              <textarea
                value={constraints}
                onChange={(e) => setConstraints(e.target.value)}
                placeholder="e.g. 1 <= nums.length <= 10^5"
                rows={3}
                className="w-full px-4 py-2 bg-slate-950/60 border border-slate-800 rounded-lg text-xs text-slate-200 placeholder-slate-650 focus:outline-none focus:border-indigo-500 transition-all font-mono"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              <div>
                <label className="block text-xs font-semibold text-slate-450 mb-1.5">Sample Input</label>
                <textarea
                  value={sampleInput}
                  onChange={(e) => setSampleInput(e.target.value)}
                  placeholder="4 9\n2 7 11 15"
                  rows={3}
                  className="w-full px-4 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 placeholder-slate-650 focus:outline-none focus:border-indigo-500 transition-all font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-450 mb-1.5">Sample Output</label>
                <textarea
                  value={sampleOutput}
                  onChange={(e) => setSampleOutput(e.target.value)}
                  placeholder="0 1"
                  rows={3}
                  className="w-full px-4 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 placeholder-slate-650 focus:outline-none focus:border-indigo-500 transition-all font-mono"
                />
              </div>
            </div>
          </div>

          {/* Card: Test cases listing */}
          <div className="glass-panel border-slate-850 p-6 rounded-2xl space-y-4">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-slate-850 pb-3">
              <h3 className="font-bold text-white text-sm flex items-center gap-2">
                <Database size={16} className="text-indigo-400" />
                <span>Test Cases Evaluation Suite</span>
              </h3>

              {/* Glowing AI helper trigger */}
              <button
                type="button"
                onClick={handleGenerateWithAi}
                disabled={generatingAi}
                className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-violet-650 to-indigo-650 hover:from-violet-550 hover:to-indigo-550 border border-indigo-500/35 text-white rounded-xl text-xs font-bold transition-all shadow-md glow-pulse disabled:opacity-50"
              >
                <Sparkles size={13} className={generatingAi ? 'animate-spin' : ''} />
                <span>{generatingAi ? 'Generating AI Edge cases...' : 'Generate with AI'}</span>
              </button>
            </div>

            <div className="space-y-4 pt-2">
              {testCases.map((tc, idx) => (
                <div 
                  key={idx} 
                  className="p-4 bg-slate-950/40 border border-slate-850 rounded-xl flex flex-col gap-3 relative"
                >
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] text-indigo-400 font-bold uppercase tracking-wider">
                      Case #{idx + 1} {tc.type ? `(${tc.type})` : ''}
                    </span>
                    <div className="flex items-center gap-4">
                      {/* Hidden Case toggle */}
                      <button
                        type="button"
                        onClick={() => handleTestCaseChange(idx, 'is_hidden', !tc.is_hidden)}
                        className={`flex items-center gap-1 text-[10px] font-semibold transition-all ${
                          tc.is_hidden ? 'text-purple-400' : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        {tc.is_hidden ? (
                          <>
                            <EyeOff size={12} />
                            <span>Hidden Case</span>
                          </>
                        ) : (
                          <>
                            <Eye size={12} />
                            <span>Public Case</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleRemoveTestCase(idx)}
                        disabled={testCases.length === 1}
                        className="text-slate-500 hover:text-rose-400 transition-all disabled:opacity-30"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] text-slate-500 uppercase tracking-widest font-semibold mb-1">Standard Input</label>
                      <textarea
                        value={tc.input}
                        onChange={(e) => handleTestCaseChange(idx, 'input', e.target.value)}
                        placeholder="Input parameters..."
                        rows={2}
                        className="w-full px-3 py-1.5 bg-slate-950 border border-slate-850 rounded-lg text-xs text-slate-350 focus:outline-none focus:border-indigo-500 font-mono"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-slate-500 uppercase tracking-widest font-semibold mb-1">Expected Output</label>
                      <textarea
                        value={tc.expected_output}
                        onChange={(e) => handleTestCaseChange(idx, 'expected_output', e.target.value)}
                        placeholder="Expected output string..."
                        rows={2}
                        className="w-full px-3 py-1.5 bg-slate-950 border border-slate-850 rounded-lg text-xs text-slate-350 focus:outline-none focus:border-indigo-500 font-mono"
                        required
                      />
                    </div>
                  </div>
                </div>
              ))}

              <button
                type="button"
                onClick={handleAddTestCase}
                className="w-full flex items-center justify-center gap-1.5 py-3 border border-dashed border-slate-800 hover:border-indigo-500/50 hover:bg-slate-900/10 text-slate-400 hover:text-white rounded-xl text-xs font-semibold transition-all"
              >
                <Plus size={14} />
                <span>Add Custom Test Case</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right Side: Options sidebar */}
        <div className="space-y-6">
          <div className="glass-panel border-slate-850 p-6 rounded-2xl space-y-4">
            <h3 className="font-bold text-white text-sm border-b border-slate-850 pb-2">Configuration Settings</h3>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Difficulty Scale</label>
                <select
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-sm text-slate-300 focus:outline-none focus:border-indigo-500 cursor-pointer"
                >
                  <option value="Easy">Easy</option>
                  <option value="Medium">Medium</option>
                  <option value="Hard">Hard</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Time Limit (ms)</label>
                <input
                  type="number"
                  value={timeLimit}
                  onChange={(e) => setTimeLimit(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-sm text-slate-300 focus:outline-none focus:border-indigo-500"
                  min={500}
                  max={10000}
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Memory Limit (MB)</label>
                <input
                  type="number"
                  value={memoryLimit}
                  onChange={(e) => setMemoryLimit(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-sm text-slate-300 focus:outline-none focus:border-indigo-500"
                  min={16}
                  max={1024}
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Tags (comma-separated)</label>
                <input
                  type="text"
                  value={tagsInput}
                  onChange={(e) => setTagsInput(e.target.value)}
                  placeholder="e.g. arrays, hash-table, dynamic-programming"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-sm text-slate-300 placeholder-slate-650 focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="w-full flex items-center justify-center gap-2 mt-4 py-3 bg-indigo-650 hover:bg-indigo-550 active:bg-indigo-700 text-white border border-indigo-500/40 rounded-xl text-sm font-semibold shadow-lg shadow-indigo-600/10 transition-all disabled:opacity-50"
            >
              <Save size={16} />
              <span>{isEdit ? 'Update Problem' : 'Publish Problem'}</span>
            </button>
          </div>

          {/* Guidelines info card */}
          <div className="p-4 bg-slate-950/40 border border-slate-850 rounded-2xl flex gap-3 text-xs text-slate-500">
            <AlertCircle size={18} className="text-slate-600 shrink-0" />
            <div className="space-y-1">
              <p className="font-semibold text-slate-400">Judging Note:</p>
              <p className="leading-relaxed">Trailing whitespaces are automatically stripped during comparison. Verify test outputs format details before publishing.</p>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};

export default ProblemCreator;
