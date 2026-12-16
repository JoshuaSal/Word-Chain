//src/game/wordVerifier.ts
import wordExistsModule from 'word-exists';

const LETTERS_ONLY_REGEX = /^[a-z]+$/;

type WordExistsFn = (word: string) => boolean;

const checkWordExists: WordExistsFn =
  typeof wordExistsModule === 'function'
    ? (wordExistsModule as WordExistsFn)
    : ((wordExistsModule as unknown as { default: WordExistsFn }).default ??
      (() => false));

/**
 * Step 1 of verification: checks whether the input is a valid real word.
 * Accepts optional extra valid words (such as standalone words from your compound list)
 * in case a valid game word isn't present in word-exists's dictionary.
 */
export function isValidRealWord(
  rawWord: string,
  extraValidWords?: ReadonlySet<string>
): boolean {
  const normalized = rawWord.trim().toLowerCase();

  if (!normalized || !LETTERS_ONLY_REGEX.test(normalized)) {
    return false;
  }

  if (extraValidWords?.has(normalized)) {
    return true;
  }

  return Boolean(checkWordExists(normalized));
}