import { getDashboardFor } from '../services/dashboardService.js';

export const getDashboard = async (req, res) => res.json(await getDashboardFor(req.user));
