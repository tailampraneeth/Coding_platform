import { dbService } from '../services/dbService.js';
import { sendSuccess, sendError } from '../utils/responseHelper.js';
import { logger } from '../utils/logger.js';

export const getStudentAnalytics = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const submissions = await dbService.getSubmissions({ userId });
    const user = await dbService.getUserById(userId);
    const problems = await dbService.getProblems();

    const totalSubmissions = submissions.length;
    const acceptedSubmissions = submissions.filter(s => s.verdict === 'Accepted');
    const acceptedCount = acceptedSubmissions.length;
    const uniqueSolvedIds = new Set(acceptedSubmissions.map(s => s.problem_id));
    const solvedCount = uniqueSolvedIds.size;
    const acceptanceRate = totalSubmissions > 0 ? Math.round((acceptedCount / totalSubmissions) * 100) : 0;

    const languageCounts = {};
    submissions.forEach(s => {
      const lang = s.language.toLowerCase();
      languageCounts[lang] = (languageCounts[lang] || 0) + 1;
    });

    const diffTotals = { Easy: 0, Medium: 0, Hard: 0 };
    problems.forEach(p => {
      diffTotals[p.difficulty] = (diffTotals[p.difficulty] || 0) + 1;
    });

    const diffSolved = { Easy: 0, Medium: 0, Hard: 0 };
    uniqueSolvedIds.forEach(pId => {
      const p = problems.find(prob => prob.id === pId);
      if (p) {
        diffSolved[p.difficulty] = (diffSolved[p.difficulty] || 0) + 1;
      }
    });

    const dailyActivity = {};
    submissions.forEach(s => {
      const date = new Date(s.submitted_at).toLocaleDateString('en-US', { weekday: 'short' });
      dailyActivity[date] = (dailyActivity[date] || 0) + 1;
    });
    
    const daysOfWeek = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const weeklyActivity = daysOfWeek.map(day => ({
      day,
      submissions: dailyActivity[day] || 0
    }));

    let totalTime = 0;
    let timeCount = 0;
    submissions.forEach(s => {
      if (s.verdict === 'Accepted') {
        totalTime += s.execution_time;
        timeCount++;
      }
    });
    const avgExecutionTime = timeCount > 0 ? Math.round(totalTime / timeCount) : 0;

    const payload = {
      summary: {
        totalSolved: solvedCount,
        totalSubmissions,
        acceptedSubmissions: acceptedCount,
        acceptanceRate,
        currentStreak: user ? user.current_streak : 0,
        longestStreak: user ? user.longest_streak : 0,
        avgExecutionTime,
        avgMemoryUsage: 12400
      },
      difficulty: {
        easy: { solved: diffSolved.Easy, total: diffTotals.Easy },
        medium: { solved: diffSolved.Medium, total: diffTotals.Medium },
        hard: { solved: diffSolved.Hard, total: diffTotals.Hard }
      },
      languages: Object.keys(languageCounts).map(name => ({
        name,
        value: languageCounts[name]
      })),
      weeklyActivity,
      recentActivity: submissions.slice(0, 5)
    };

    return sendSuccess(res, payload, 'Student analytics loaded successfully');
  } catch (err) {
    logger.error('ANALYTICS', 'Failed to retrieve student analytics', err);
    return sendError(res, 'Failed to retrieve student analytics.', err, 500);
  }
};

export const getTeacherAnalytics = async (req, res, next) => {
  try {
    const submissions = await dbService.getSubmissions();
    const contests = await dbService.getContests();
    const problems = await dbService.getProblems();

    const activeContestsCount = contests.filter(c => c.status === 'Active').length;
    const totalProblems = problems.length;
    
    const studentSet = new Set(submissions.map(s => s.user_id));
    const totalActiveStudents = studentSet.size;

    const diffBreakdown = { Easy: 0, Medium: 0, Hard: 0 };
    problems.forEach(p => {
      diffBreakdown[p.difficulty] += 1;
    });

    const timeline = [
      { date: 'Mon', submissions: 0, accepted: 0 },
      { date: 'Tue', submissions: 0, accepted: 0 },
      { date: 'Wed', submissions: 0, accepted: 0 },
      { date: 'Thu', submissions: 0, accepted: 0 },
      { date: 'Fri', submissions: 0, accepted: 0 },
      { date: 'Sat', submissions: 0, accepted: 0 },
      { date: 'Sun', submissions: 0, accepted: 0 }
    ];

    submissions.forEach(s => {
      const date = new Date(s.submitted_at).toLocaleDateString('en-US', { weekday: 'short' });
      const entry = timeline.find(t => t.date === date);
      if (entry) {
        entry.submissions += 1;
        if (s.verdict === 'Accepted') {
          entry.accepted += 1;
        }
      }
    });

    const studentPerformance = [];
    const usersInDb = await dbService.getSubmissions();
    const uniqueUsersMap = new Map();
    usersInDb.forEach(sub => {
      uniqueUsersMap.set(sub.user_id, { name: sub.user_name, email: sub.user_email });
    });

    for (let [uId, uDetails] of uniqueUsersMap.entries()) {
      const userSubs = submissions.filter(s => s.user_id === uId);
      const acc = userSubs.filter(s => s.verdict === 'Accepted');
      const uniqueSolved = new Set(acc.map(s => s.problem_id)).size;
      studentPerformance.push({
        id: uId,
        name: uDetails.name,
        email: uDetails.email,
        submissions: userSubs.length,
        solved: uniqueSolved,
        successRate: userSubs.length > 0 ? Math.round((acc.length / userSubs.length) * 100) : 0
      });
    }

    const payload = {
      summary: {
        totalStudents: totalActiveStudents + 2,
        activeContests: activeContestsCount,
        totalProblems,
        totalSubmissions: submissions.length,
        avgSuccessRate: submissions.length > 0 ? Math.round((submissions.filter(s => s.verdict === 'Accepted').length / submissions.length) * 100) : 0
      },
      difficultyStats: [
        { name: 'Easy', count: diffBreakdown.Easy },
        { name: 'Medium', count: diffBreakdown.Medium },
        { name: 'Hard', count: diffBreakdown.Hard }
      ],
      submissionsTimeline: timeline,
      studentPerformance: studentPerformance.sort((a, b) => b.solved - a.solved)
    };

    return sendSuccess(res, payload, 'Teacher analytics loaded successfully');
  } catch (err) {
    logger.error('ANALYTICS', 'Failed to retrieve teacher analytics', err);
    return sendError(res, 'Failed to retrieve teacher analytics.', err, 500);
  }
};
