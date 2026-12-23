import { getDashboardData } from '../services/dashboardService.js';

export const getDashboard = async (_req, res) => res.json(await getDashboardData());
