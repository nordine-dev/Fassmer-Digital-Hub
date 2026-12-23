import mongoose from '../config/mongoose.js';
import { AppError } from '../utils/AppError.js';

export function requireDatabase(_req, _res, next) {
  next(mongoose.connection.readyState === 1 ? undefined : new AppError(503, 'Die Datenbank ist derzeit nicht erreichbar'));
}
