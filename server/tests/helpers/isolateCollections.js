import mongoose from '../../src/config/mongoose.js';

// Runs before each test file loads the models. Every test worker gets its own
// collections inside boat_inspection_test, so test files can run at the same time.
const worker = process.env.VITEST_POOL_ID;
if (!worker) throw new Error('VITEST_POOL_ID is missing, so test files cannot be kept apart');
const pluralize = mongoose.pluralize();
mongoose.pluralize((name) => `worker${worker}_${pluralize(name)}`);
