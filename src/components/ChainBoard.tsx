import type { ChainNode } from '../types/game';

interface ChainBoardProps {
  nodes: ChainNode[];
  activeIndex: number;
  revealedLetterCount: number;
  revealAll: boolean;
}

function formatMaskedWord(word: string, revealedCount: number): string {
  const maxHintLetters = word.length > 1 ? word.length - 1 : 0;
  const count = Math.min(Math.max(revealedCount, 0), maxHintLetters);

  return word
    .split('')
    .map((char, idx) => (idx < count ? char.toUpperCase() : '_'))
    .join(' ');
}

export function ChainBoard({
  nodes,
  activeIndex,
  revealedLetterCount,
  revealAll,
}: ChainBoardProps) {
  const rows: ChainNode[][] = [];
  for (let i = 0; i < nodes.length; i += 2) {
    rows.push(nodes.slice(i, i + 2));
  }

  const renderNodeLabel = (node: ChainNode) => {
    if (revealAll || node.revealed || node.solved) {
      return node.word;
    }

    if (node.index === activeIndex) {
      return formatMaskedWord(node.word, revealedLetterCount);
    }

    return '•••';
  };

  const renderCard = (node: ChainNode) => {
    const isTarget = !revealAll && !node.solved && node.index === activeIndex;

    return (
      <div
        key={node.index}
        className={[
          'chain-node',
          node.solved || node.revealed ? 'is-visible' : 'is-hidden',
          isTarget ? 'is-target' : '',
          revealAll && !node.solved && !node.revealed
            ? 'is-revealed-on-end'
            : '',
        ]
          .filter(Boolean)
          .join(' ')}
      >
        <span className="node-step">#{node.index + 1}</span>
        <span className="node-word">{renderNodeLabel(node)}</span>
      </div>
    );
  };

  return (
    <section className="chain-board" aria-label="Word chain">
      {rows.map((row, rowIndex) => {
        const isReversedRow = rowIndex % 2 === 1;
        const hasNextRow = rowIndex < rows.length - 1;
        const firstNode = row[0];
        const secondNode = row[1];
        const orderedCards =
          secondNode && isReversedRow
            ? [renderCard(secondNode), renderCard(firstNode)]
            : [
                firstNode && renderCard(firstNode),
                secondNode && renderCard(secondNode),
              ];

        return (
          <div key={rowIndex} className="chain-row-wrapper">
            <div className="chain-row">
              {orderedCards[0]}

              {secondNode && (
                <div className="connector-h" aria-hidden="true">
                  <span className="connector-line" />
                  <span className="connector-arrow">
                    {isReversedRow ? '←' : '→'}
                  </span>
                </div>
              )}

              {orderedCards[1]}
            </div>

            {hasNextRow && (
              <div
                className={`connector-turn ${
                  isReversedRow ? 'turn-from-left' : 'turn-from-right'
                }`}
                aria-hidden="true"
              >
                <span className="turn-elbow" />
                <span className="turn-arrow">↓</span>
              </div>
            )}
          </div>
        );
      })}
    </section>
  );
}