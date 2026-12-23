import mongoose from './mongoose.js';
import * as models from '../models/index.js';

const state = { configured: false, error: null };

/** Removes credentials from any connection string inside a message. */
export function redact(message) {
  return String(message).replace(/(mongodb(?:\+srv)?:\/\/)[^\s]*@/gi, '$1***@');
}

/**
 * Connects to Atlas and creates any missing indexes, which enforce unique emails and boat IDs.
 * Returns false, and records why, when that is not possible.
 * @param {{ dbName?: string }} options dbName overrides the database named in the URI.
 */
export async function connectDatabase(uri, { dbName } = {}) {
  state.configured = Boolean(uri);
  state.error = null;
  if (!uri) return false;

  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 10_000, ...(dbName && { dbName }) });
    await Promise.all(Object.values(models).map((model) => model.createIndexes()));
    return true;
  } catch (error) {
    state.error = redact(error.message);
    await mongoose.disconnect();
    return false;
  }
}

/** Live database status, based on a real ping rather than on configuration. */
export async function getDatabaseStatus() {
  if (!state.configured) return 'not_configured';
  if (mongoose.connection.readyState !== 1) return 'disconnected';
  try {
    await mongoose.connection.db.command({ ping: 1 }, { timeoutMS: 3000 });
    return 'connected';
  } catch {
    return 'disconnected';
  }
}

export const getDatabaseError = () => state.error;
export const disconnectDatabase = () => mongoose.disconnect();
