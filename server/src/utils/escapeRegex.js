/** Makes user input safe to use as literal text in a regular expression. MongoDB refuses a raw null character. */
export const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replaceAll('\0', '\\x00');
