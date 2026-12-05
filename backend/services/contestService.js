import { dbService } from './dbService.js';

export const contestService = {
  getContests: () => dbService.getContests(),
  getContestById: (id) => dbService.getContestById(id),
  createContest: (contest, problemIds) => dbService.createContest(contest, problemIds),
  updateContest: (id, contest, problemIds) => dbService.updateContest(id, contest, problemIds),
  deleteContest: (id) => dbService.deleteContest(id),
  joinContest: (contestId, userId) => dbService.joinContest(contestId, userId),
  getContestParticipants: (contestId) => dbService.getContestParticipants(contestId),
  getContestLeaderboard: (contestId) => dbService.getContestLeaderboard(contestId),
  getContestParticipantsDetails: (contestId) => dbService.getContestParticipantsDetails(contestId)
};
