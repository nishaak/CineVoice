/**
 * Removes characters and symbols that are likely to cause issues with Text-to-Speech APIs,
 * such as emojis.
 * @param text The input string to sanitize.
 * @returns A sanitized string with unsupported characters removed.
 */
export const sanitizeForTTS = (text: string): string => {
  // This regex targets a broad range of emoji and symbol characters.
  // It's not exhaustive but covers the most common sets.
  const unsupportedCharsRegex = /([\u2700-\u27BF]|[\uE000-\uF8FF]|\uD83C[\uDC00-\uDFFF]|\uD83D[\uDC00-\uDFFF]|[\u2011-\u26FF]|\uD83E[\uDD10-\uDDFF])/g;
  return text.replace(unsupportedCharsRegex, '').trim();
};
