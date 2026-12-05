import { contestService } from '../services/contestService.js';
import { sendSuccess, sendError } from '../utils/responseHelper.js';
import { logger } from '../utils/logger.js';

export const getContests = async (req, res, next) => {
  try {
    const contests = await contestService.getContests();
    return sendSuccess(res, contests, 'Contests retrieved successfully');
  } catch (err) {
    logger.error('CONTEST', 'Failed to retrieve contests list', err);
    return sendError(res, 'Failed to retrieve contests.', err, 500);
  }
};

export const getContestById = async (req, res, next) => {
  const { id } = req.params;
  try {
    const contest = await contestService.getContestById(id);
    if (!contest) {
      return sendError(res, 'Contest not found.', null, 404);
    }
    
    // Fetch associated participant profile details
    const participantsList = await contestService.getContestParticipantsDetails(id);

    const payload = {
      contest: {
        ...contest,
        name: contest.title
      },
      problems: contest.problems || [],
      participants: participantsList || []
    };

    return sendSuccess(res, payload, 'Contest details retrieved successfully');
  } catch (err) {
    logger.error('CONTEST', `Failed to retrieve contest ID: ${id}`, err);
    return sendError(res, 'Failed to retrieve contest.', err, 500);
  }
};

export const createContest = async (req, res, next) => {
  const { title, description, start_time, end_time, visibility, problemIds } = req.body;
  try {
    const contest = await contestService.createContest({
      title,
      description,
      start_time,
      end_time,
      visibility,
      created_by: req.user.id
    }, problemIds);
    logger.info('CONTEST', `Contest created successfully: ${title} by ${req.user.email}`);
    return sendSuccess(res, contest, 'Contest scheduled successfully', 201);
  } catch (err) {
    logger.error('CONTEST', 'Failed to create contest', err);
    return sendError(res, err.message || 'Failed to schedule contest.', err, 400);
  }
};

export const joinContest = async (req, res, next) => {
  const { id } = req.params;
  try {
    await contestService.joinContest(id, req.user.id);
    logger.info('CONTEST', `User ${req.user.email} joined contest ID: ${id}`);
    return sendSuccess(res, null, 'Successfully joined contest');
  } catch (err) {
    logger.error('CONTEST', `User ${req.user.email} failed to join contest ID: ${id}`, err);
    return sendError(res, 'Failed to join contest.', err, 400);
  }
};

export const getContestLeaderboard = async (req, res, next) => {
  const { id } = req.params;
  try {
    const leaderboard = await contestService.getContestLeaderboard(id);
    return sendSuccess(res, leaderboard, 'Contest leaderboard loaded successfully');
  } catch (err) {
    logger.error('CONTEST', `Failed to compute leaderboard for contest ID: ${id}`, err);
    return sendError(res, 'Failed to compute leaderboard.', err, 500);
  }
};

export const updateContest = async (req, res, next) => {
  const { id } = req.params;
  const { title, description, start_time, end_time, visibility, problemIds } = req.body;
  try {
    const contest = await contestService.updateContest(id, {
      title,
      description,
      start_time,
      end_time,
      visibility
    }, problemIds);
    logger.info('CONTEST', `Contest ID: ${id} updated successfully by ${req.user.email}`);
    return sendSuccess(res, contest, 'Contest updated successfully');
  } catch (err) {
    logger.error('CONTEST', `Failed to update contest ID: ${id}`, err);
    return sendError(res, err.message || 'Failed to update contest.', err, 400);
  }
};

export const deleteContest = async (req, res, next) => {
  const { id } = req.params;
  try {
    await contestService.deleteContest(id);
    logger.info('CONTEST', `Contest ID: ${id} deleted successfully by ${req.user.email}`);
    return sendSuccess(res, null, 'Contest deleted successfully');
  } catch (err) {
    logger.error('CONTEST', `Failed to delete contest ID: ${id}`, err);
    return sendError(res, 'Failed to delete contest.', err, 400);
  }
};
