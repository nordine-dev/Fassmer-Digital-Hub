import { runSeed, TEST_DATABASE } from './run.js';
import { seedShowcase } from './seedShowcase.js';

await runSeed((env) => seedShowcase(env), { dbName: TEST_DATABASE });
