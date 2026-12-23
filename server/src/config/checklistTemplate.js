/**
 * Generic visual checks for the prototype. They contain no technical limits or
 * values: real checks must come from the manufacturer and the applicable rules.
 */
const TEMPLATE = {
  'Battery system': ['Battery housing and mounting', 'Terminals and cables', 'Charge indicator'],
  'Emergency lighting': ['Interior emergency light', 'Exterior position light', 'Searchlight'],
  'Doors and hatches': ['Opening and closing', 'Seals and gaskets', 'Locks and handles'],
  'Safety equipment': ['Lifejackets and immersion suits', 'First-aid kit', 'Fire extinguisher', 'Distress signals'],
  'Communication equipment': ['Radio equipment', 'Emergency beacon', 'Antennas and connections'],
  'Hull visual inspection': ['Outer hull surface', 'Fenders and grab lines', 'Hooks and lifting points'],
};

export const createChecklist = () =>
  Object.entries(TEMPLATE).flatMap(([category, labels]) => labels.map((label) => ({ category, label })));
