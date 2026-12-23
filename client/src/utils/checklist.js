/** Groups items by category, keeping each item's position for error messages. */
export function groupByCategory(checklist) {
  const groups = new Map();
  checklist.forEach((item, index) => {
    if (!groups.has(item.category)) groups.set(item.category, []);
    groups.get(item.category).push({ ...item, index });
  });
  return [...groups].map(([category, items]) => ({ category, items }));
}

/** What still prevents completion, keyed like the server's messages. */
export function findMissing(checklist) {
  const missing = {};
  checklist.forEach((item, index) => {
    if (item.result === 'Problem' && item.problemDescription.trim().length < 5) {
      missing[`checklist.${index}.problemDescription`] = 'Beschreiben Sie den Mangel (mindestens 5 Zeichen)';
    }
    if (item.result === 'Not checked' && !item.notes.trim()) {
      missing[`checklist.${index}.notes`] = 'Begründen Sie, warum dieser Punkt nicht geprüft wurde';
    }
  });
  return missing;
}

export const toProgress = ({ checklist, generalNotes }) => ({
  generalNotes,
  items: checklist.map(({ _id, result, severity, problemDescription, notes }) => ({ id: _id, result, severity, problemDescription, notes })),
});
