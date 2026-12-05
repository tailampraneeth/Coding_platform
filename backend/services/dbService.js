import { supabase } from './supabaseClient.js';
import { v4 as uuidv4 } from 'uuid';

export const dbService = {
  // ==========================================
  // USERS
  // ==========================================
  getUserByEmail: async (email) => {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('email', email)
      .maybeSingle();
    if (error) throw error;
    return data;
  },

  getUserById: async (id) => {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', id)
      .maybeSingle();
    if (error) throw error;
    return data;
  },

  createUser: async (user) => {
    const newUser = {
      id: user.id || uuidv4(),
      name: user.name,
      email: user.email,
      role: user.role,
      avatar: user.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(user.name)}`,
      current_streak: 0,
      longest_streak: 0,
      total_solved: 0,
      created_at: new Date().toISOString()
    };

    const { data, error } = await supabase
      .from('users')
      .insert([newUser])
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  updateUserStats: async (id, solvedCountInc = 0, streakUpdate = null) => {
    const { data: user, error: fetchErr } = await supabase
      .from('users')
      .select('total_solved, current_streak, longest_streak')
      .eq('id', id)
      .single();
    if (fetchErr || !user) return null;

    const updates = {};
    if (solvedCountInc > 0) {
      updates.total_solved = user.total_solved + solvedCountInc;
    }
    if (streakUpdate) {
      updates.current_streak = streakUpdate.current_streak;
      updates.longest_streak = Math.max(user.longest_streak, streakUpdate.current_streak);
    }

    const { data, error } = await supabase
      .from('users')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  // ==========================================
  // PROBLEMS
  // ==========================================
  getProblems: async () => {
    const { data, error } = await supabase
      .from('problems')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data;
  },

  getProblemById: async (id) => {
    const { data: problem, error } = await supabase
      .from('problems')
      .select('*')
      .eq('id', id)
      .maybeSingle();
    if (error) throw error;
    if (!problem) return null;

    // Fetch associated test cases
    const { data: testCases, error: tcError } = await supabase
      .from('test_cases')
      .select('*')
      .eq('problem_id', id);
    if (tcError) throw tcError;

    return { ...problem, testCases: testCases || [] };
  },

  createProblem: async (problem, testCases) => {
    const newProblem = {
      title: problem.title,
      description: problem.description,
      difficulty: problem.difficulty,
      constraints: problem.constraints,
      input_format: problem.input_format,
      output_format: problem.output_format,
      time_limit: problem.time_limit || 2000,
      memory_limit: problem.memory_limit || 256,
      created_by: problem.created_by,
      tags: problem.tags || [],
      created_at: new Date().toISOString()
    };

    const { data, error } = await supabase
      .from('problems')
      .insert([newProblem])
      .select()
      .single();
    if (error) throw error;

    if (testCases && testCases.length > 0) {
      const formattedTestCases = testCases.map(tc => ({
        problem_id: data.id,
        input: tc.input,
        expected_output: tc.expected_output,
        is_hidden: tc.is_hidden || false
      }));
      const { error: tcError } = await supabase
        .from('test_cases')
        .insert(formattedTestCases);
      if (tcError) throw tcError;
    }
    return data;
  },

  updateProblem: async (id, problem, testCases) => {
    const { data, error } = await supabase
      .from('problems')
      .update(problem)
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;

    if (testCases) {
      // Clear old testcases
      await supabase.from('test_cases').delete().eq('problem_id', id);
      if (testCases.length > 0) {
        const formattedTestCases = testCases.map(tc => ({
          problem_id: id,
          input: tc.input,
          expected_output: tc.expected_output,
          is_hidden: tc.is_hidden || false
        }));
        const { error: tcError } = await supabase
          .from('test_cases')
          .insert(formattedTestCases);
        if (tcError) throw tcError;
      }
    }
    return data;
  },

  deleteProblem: async (id) => {
    await supabase.from('test_cases').delete().eq('problem_id', id);
    await supabase.from('submissions').delete().eq('problem_id', id);
    await supabase.from('contest_problems').delete().eq('problem_id', id);
    
    const { error } = await supabase
      .from('problems')
      .delete()
      .eq('id', id);
    if (error) throw error;
    return true;
  },

  // ==========================================
  // TEST CASES
  // ==========================================
  getTestCases: async (problemId) => {
    const { data, error } = await supabase
      .from('test_cases')
      .select('*')
      .eq('problem_id', problemId);
    if (error) throw error;
    return data;
  },

  // ==========================================
  // CONTESTS
  // ==========================================
  getContests: async () => {
    const { data, error } = await supabase
      .from('contests')
      .select('*')
      .order('start_time', { ascending: true });
    if (error) throw error;
    
    const now = new Date();
    return data.map(c => {
      const start = new Date(c.start_time);
      const end = new Date(c.end_time);
      let status = 'Upcoming';
      if (now >= start && now <= end) status = 'Active';
      else if (now > end) status = 'Ended';
      return { ...c, status };
    });
  },

  getContestById: async (id) => {
    const { data: contest, error } = await supabase
      .from('contests')
      .select('*')
      .eq('id', id)
      .maybeSingle();
    if (error) throw error;
    if (!contest) return null;

    // Get problem ids
    const { data: cProbs } = await supabase
      .from('contest_problems')
      .select('problem_id')
      .eq('contest_id', id);
    const problemIds = cProbs ? cProbs.map(cp => cp.problem_id) : [];

    let problems = [];
    if (problemIds.length > 0) {
      const { data: probs } = await supabase
        .from('problems')
        .select('*')
        .in('id', problemIds);
      problems = probs || [];
    }

    const now = new Date();
    const start = new Date(contest.start_time);
    const end = new Date(contest.end_time);
    let status = 'Upcoming';
    if (now >= start && now <= end) status = 'Active';
    else if (now > end) status = 'Ended';

    return { ...contest, status, problems };
  },

  createContest: async (contest, problemIds) => {
    const newContest = {
      title: contest.title,
      description: contest.description,
      start_time: contest.start_time,
      end_time: contest.end_time,
      visibility: contest.visibility || 'Public',
      created_by: contest.created_by,
      created_at: new Date().toISOString()
    };

    const { data, error } = await supabase
      .from('contests')
      .insert([newContest])
      .select()
      .single();
    if (error) throw error;

    if (problemIds && problemIds.length > 0) {
      const pivotRows = problemIds.map(pId => ({
        contest_id: data.id,
        problem_id: pId
      }));
      const { error: pivotError } = await supabase
        .from('contest_problems')
        .insert(pivotRows);
      if (pivotError) throw pivotError;
    }
    return data;
  },

  updateContest: async (id, contest, problemIds) => {
    const { data, error } = await supabase
      .from('contests')
      .update({
        title: contest.title,
        description: contest.description,
        start_time: contest.start_time,
        end_time: contest.end_time,
        visibility: contest.visibility
      })
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;

    await supabase
      .from('contest_problems')
      .delete()
      .eq('contest_id', id);

    if (problemIds && problemIds.length > 0) {
      const pivotRows = problemIds.map(pId => ({
        contest_id: id,
        problem_id: pId
      }));
      const { error: pivotError } = await supabase
        .from('contest_problems')
        .insert(pivotRows);
      if (pivotError) throw pivotError;
    }
    return data;
  },

  deleteContest: async (id) => {
    await supabase
      .from('contest_problems')
      .delete()
      .eq('contest_id', id);

    await supabase
      .from('contest_participants')
      .delete()
      .eq('contest_id', id);

    const { error } = await supabase
      .from('contests')
      .delete()
      .eq('id', id);
    if (error) throw error;
    return true;
  },

  joinContest: async (contestId, userId) => {
    const newParticipant = {
      contest_id: contestId,
      user_id: userId,
      joined_at: new Date().toISOString()
    };

    const { error } = await supabase
      .from('contest_participants')
      .insert([newParticipant]);
    if (error && error.code !== '23505') throw error;
    return true;
  },

  getContestParticipants: async (contestId) => {
    const { data, error } = await supabase
      .from('contest_participants')
      .select('user_id')
      .eq('contest_id', contestId);
    if (error) throw error;
    return data.map(d => d.user_id);
  },

  getContestParticipantsDetails: async (contestId) => {
    const { data, error } = await supabase
      .from('contest_participants')
      .select('user_id, users(name, email)')
      .eq('contest_id', contestId);
    if (error) throw error;
    return (data || []).map(d => ({
      id: d.user_id,
      user_id: d.user_id,
      student_name: d.users?.name || 'Student',
      student_email: d.users?.email || ''
    }));
  },

  // ==========================================
  // SUBMISSIONS
  // ==========================================
  getSubmissions: async (filters = {}) => {
    let query = supabase
      .from('submissions')
      .select('*, users(name, email), problems(title)')
      .order('submitted_at', { ascending: false });

    if (filters.userId) query = query.eq('user_id', filters.userId);
    if (filters.problemId) query = query.eq('problem_id', filters.problemId);
    if (filters.contestId) query = query.eq('contest_id', filters.contestId);
    if (filters.verdict) query = query.eq('verdict', filters.verdict);

    const { data, error } = await query;
    if (error) throw error;

    return data.map(s => ({
      id: s.id,
      user_id: s.user_id,
      problem_id: s.problem_id,
      contest_id: s.contest_id,
      code: s.code,
      language: s.language,
      verdict: s.verdict,
      execution_time: s.execution_time || 0,
      memory_usage: s.memory_usage || 0,
      passed_test_cases: s.passed_test_cases || 0,
      total_test_cases: s.total_test_cases || 0,
      submitted_at: s.submitted_at,
      user_name: s.users ? s.users.name : 'Unknown Student',
      user_email: s.users ? s.users.email : '',
      problem_title: s.problems ? s.problems.title : 'Deleted Problem'
    }));
  },

  createSubmission: async (submission) => {
    const dbSub = {
      user_id: submission.user_id,
      problem_id: submission.problem_id,
      contest_id: submission.contest_id,
      code: submission.code,
      language: submission.language,
      verdict: submission.verdict,
      execution_time: submission.execution_time || 0,
      memory_usage: submission.memory_usage || 0,
      passed_test_cases: submission.passed_test_cases || 0,
      total_test_cases: submission.total_test_cases || 0,
      submitted_at: new Date().toISOString()
    };

    const { data, error } = await supabase
      .from('submissions')
      .insert([dbSub])
      .select()
      .single();
    if (error) throw error;

    // Increment user solved counts
    if (submission.verdict === 'Accepted') {
      const { data: previousAccepts } = await supabase
        .from('submissions')
        .select('id')
        .eq('user_id', submission.user_id)
        .eq('problem_id', submission.problem_id)
        .eq('verdict', 'Accepted')
        .neq('id', data.id);

      if (!previousAccepts || previousAccepts.length === 0) {
        await dbService.updateUserStats(submission.user_id, 1, null);
      }
    }

    return {
      id: data.id,
      user_id: data.user_id,
      problem_id: data.problem_id,
      contest_id: data.contest_id,
      code: data.code,
      language: data.language,
      verdict: data.verdict,
      execution_time: data.execution_time,
      memory_usage: data.memory_usage,
      passed_test_cases: data.passed_test_cases,
      total_test_cases: data.total_test_cases,
      submitted_at: data.submitted_at
    };
  },

  // ==========================================
  // LEADERBOARD RANKINGS
  // ==========================================
  getContestLeaderboard: async (contestId) => {
    const contest = await dbService.getContestById(contestId);
    if (!contest) return [];

    const startTime = new Date(contest.start_time);

    // Fetch all submissions under this contest
    const { data: subs, error } = await supabase
      .from('submissions')
      .select('*, users(name, email)')
      .eq('contest_id', contestId)
      .order('submitted_at', { ascending: true });

    if (error) throw error;

    const mappedSubs = subs.map(s => ({
      ...s,
      submitted_at: s.submitted_at,
      user_name: s.users ? s.users.name : 'Unknown Student',
      user_email: s.users ? s.users.email : ''
    }));

    return computeLeaderboard(mappedSubs, startTime);
  }
};

// Compute rankings using ties penalty algorithm
function computeLeaderboard(submissions, contestStartTime) {
  const standings = {};

  submissions.forEach(sub => {
    const userId = sub.user_id;
    if (!standings[userId]) {
      standings[userId] = {
        userId,
        userName: sub.user_name,
        userEmail: sub.user_email,
        solvedCount: 0,
        penalty: 0,
        problems: {}
      };
    }

    const pId = sub.problem_id;
    if (!standings[userId].problems[pId]) {
      standings[userId].problems[pId] = { solved: false, attempts: 0, solvedTime: 0 };
    }

    const pState = standings[userId].problems[pId];
    if (pState.solved) return; // Ignore attempts after AC

    if (sub.verdict === 'Accepted') {
      pState.solved = true;
      const subTime = new Date(sub.submitted_at);
      const minutes = Math.floor((subTime - contestStartTime) / (60 * 1000));
      pState.solvedTime = minutes >= 0 ? minutes : 0;
      
      standings[userId].solvedCount += 1;
      standings[userId].penalty += pState.solvedTime + (pState.attempts * 20); // 20 min wrong penalty
    } else {
      pState.attempts += 1;
    }
  });

  return Object.values(standings).sort((a, b) => {
    if (b.solvedCount !== a.solvedCount) {
      return b.solvedCount - a.solvedCount;
    }
    return a.penalty - b.penalty;
  });
}
