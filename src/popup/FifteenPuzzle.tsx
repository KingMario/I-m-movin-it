import React from 'react';
import {
  FIFTEEN_PUZZLE_RECORD_KEY as recordKey,
  FIFTEEN_PUZZLE_STORAGE_KEY as storageKey,
  useFifteenPuzzleGame,
} from '../hooks/useFifteenPuzzleGame';
import { PuzzleButtons } from './PuzzleButtons';
import { PuzzleTile } from './PuzzleTile';
import { Timer } from './Timer';

const FifteenPuzzle: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const {
    tiles,
    moves,
    timerRunning,
    elapsed,
    setElapsed,
    bestTime,
    bestMoves,
    handleClearRecords,
    shuffle,
    handleTileClick,
    handleKeyDown,

    isSolved,
  } = useFifteenPuzzleGame({
    gameName: 'Fifteen Puzzle',
    storageKey,
    recordKey,
  });

  return (
    <div className="p-4 bg-sky-100">
      <div className="flex justify-between items-center mb-4">
        <button
          onClick={onBack}
          className="font-semibold text-sky-700 hover:text-sky-900"
        >
          &larr; Back to menu
        </button>
      </div>
      <div className="flex justify-between items-center mb-2">
        <div className="font-semibold text-sky-800">
          Time:{' '}
          <Timer
            isRunning={timerRunning}
            initialSeconds={elapsed}
            onTick={setElapsed}
          />
        </div>
        <div className="font-semibold text-sky-800">Moves: {moves}</div>
      </div>
      <div className="flex justify-between items-center mb-4 text-xs text-sky-600">
        <div>
          Best Time:{' '}
          {bestTime !== undefined
            ? `${Math.floor(bestTime / 60)
                .toString()
                .padStart(
                  2,
                  '0'
                )}:${(bestTime % 60).toString().padStart(2, '0')}`
            : '--:--'}
        </div>
        <div>Best Moves: {bestMoves !== undefined ? bestMoves : '--'}</div>
      </div>
      <div className="relative">
        <div
          className="grid grid-cols-4 gap-2 p-2 bg-sky-200 rounded-lg shadow-inner"
          role="grid"
          aria-label="Sliding puzzle game board"
        >
          {tiles.map((tile, index) => (
            <PuzzleTile
              key={index}
              tile={tile}
              index={index}
              isSolved={isSolved}
              onTileClick={handleTileClick}
              onKeyDown={handleKeyDown}
              className={`flex items-center justify-center text-orange-900 text-4xl font-bold
                aspect-square select-none transition-all rounded-lg
                ${
                  isSolved
                    ? ''
                    : 'focus:outline-none focus:ring-2 focus:ring-offset-2'
                }
              `}
              emptyTileClassName={`bg-sky-100 shadow-inner
                ${isSolved ? '' : 'focus:ring-sky-500'}
              `}
              numberedTileClassName={`
                bg-[linear-gradient(to_bottom_right,_#f97316,_#fcd34d)]
                shadow-[1px_1px_1px_#9a3412,inset_2px_3px_5px_rgba(0,0,0,0.3),inset_-2px_-3px_5px_rgba(255,255,255,0.5)]
                ${isSolved ? '' : 'focus:ring-orange-500'}
                ${isSolved ? '' : 'cursor-pointer'}
                ${
                  isSolved
                    ? ''
                    : 'hover:bg-[linear-gradient(to_bottom_right,_#fb923c,_#fde68a)]'
                }
                ${
                  isSolved
                    ? ''
                    : 'active:shadow-[inset_2px_2px_1px_#9a3412,inset_2px_3px_5px_rgba(0,0,0,0.3),inset_-2px_-3px_5px_rgba(255,255,255,0.5)]'
                }
              `}
            />
          ))}
        </div>
        {isSolved && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/20 rounded-lg animate-fade-in">
            <div className="bg-gradient-to-r from-emerald-400 to-emerald-600 text-white font-bold text-2xl px-8 py-4 rounded-full shadow-2xl animate-bounce animate-glow">
              🎉 You won! 🎉
            </div>
          </div>
        )}
      </div>
      <PuzzleButtons
        shuffle={shuffle}
        handleClearRecords={handleClearRecords}
      />
    </div>
  );
};

export default FifteenPuzzle;
