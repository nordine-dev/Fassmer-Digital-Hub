import { runSeed } from './run.js';
import { seedInspections } from './seedInspections.js';

await runSeed(() => seedInspections());
