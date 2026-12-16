import rawCompoundWords from '../data/compound_words.txt?raw';
import { getRandomIntInclusive } from '../utils/utility';

export function splitCompoundPair(pair: string): [string, string] | null {
  const parts = pair.split('_');
  if (parts.length !== 2 || !parts[0] || !parts[1]) {
    return null;
  }
  return [parts[0], parts[1]];
}

const compoundPairs: string[] = Array.from(
  new Set(
    rawCompoundWords
      .split(/\r?\n/)
      .map((line) => line.trim().toLowerCase())
      .filter((line) => splitCompoundPair(line) !== null)
  )
);

export function generateWordChain(targetLength = 6, maxAttempts = 50): string[] {
  if (compoundPairs.length === 0 || targetLength <= 0) {
    return [];
  }

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const startPair =
      compoundPairs[getRandomIntInclusive(0, compoundPairs.length - 1)];
    const splitStart = startPair ? splitCompoundPair(startPair) : null;
    if (!splitStart) continue;

    const chain: string[] = [splitStart[0], splitStart[1]];
    const usedWords = new Set<string>(chain);

    const extendChain = (): boolean => {
      if (chain.length === targetLength) {
        return true;
      }

      const currentRight = chain[chain.length - 1];
      const matches = compoundPairs.filter((pair) =>
        pair.startsWith(`${currentRight}_`)
      );

      // Shuffle candidate matches so we don't always pick the same branch
      const shuffled = [...matches].sort(() => Math.random() - 0.5);

      for (const candidate of shuffled) {
        const splitNext = splitCompoundPair(candidate);
        if (!splitNext) continue;

        const nextWord = splitNext[1];
        // Prevent loops like "back -> water -> back"
        if (usedWords.has(nextWord)) continue;

        chain.push(nextWord);
        usedWords.add(nextWord);

        if (extendChain()) {
          return true;
        }

        // Dead end down this branch: backtrack and try the next candidate
        chain.pop();
        usedWords.delete(nextWord);
      }

      return false;
    };

    if (extendChain()) {
      return chain;
    }
  }

  throw new Error(`Could not generate a chain of length ${targetLength}`);
}