import React, { useEffect, useState } from 'react';
import {
  DEFAULT_IMAGE,
  GRID_SIZE,
  GRID_WIDTH,
  PICTURE_PUZZLE_RECORD_KEY as recordKey,
  PICTURE_PUZZLE_STORAGE_KEY as storageKey,
  useFifteenPuzzleGame,
  USER_IMAGE_KEY,
} from '../hooks/useFifteenPuzzleGame';
import { getFile } from '../utils/fileStore';
import { PicturePreview } from './PicturePreview';
import { PuzzleButtons } from './PuzzleButtons';
import { PuzzleTile } from './PuzzleTile';
import { Timer } from './Timer';

const PicturePuzzle: React.FC<{ onBack: () => void }> = ({ onBack }) => {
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
    gameName: 'Picture Puzzle',
    storageKey,
    recordKey,
  });

  const [imagePath, setImagePath] = useState<string>(DEFAULT_IMAGE);
  const [aspectRatio, setAspectRatio] = useState(1.25);
  const [isImageLoaded, setIsImageLoaded] = useState(false);

  // Calculate tile width and height to preserve aspect ratio
  const tileWidth = GRID_WIDTH / GRID_SIZE;
  const tileHeight = tileWidth / aspectRatio;

  // Load user image from storage on mount
  useEffect(() => {
    (async () => {
      try {
        const base64 = await getFile(USER_IMAGE_KEY);
        if (base64) {
          setImagePath(base64);
          setIsImageLoaded(true);
          return;
        }
      } catch {
        // ignore
      }
      // If no base64 is found in IndexedDB, use default image
      setImagePath(DEFAULT_IMAGE);
      setIsImageLoaded(true);
    })();
  }, []);

  return (
    <div className="p-4 bg-sky-100">
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={onBack}
          className="font-semibold text-sky-700 hover:text-sky-900"
        >
          &larr; Back to menu
        </button>
        {isImageLoaded && (
          <PicturePreview
            imagePath={imagePath}
            setAspectRatio={setAspectRatio}
          />
        )}
      </div>
      <div className="relative">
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
        <div className="relative group w-[268px]">
          {isImageLoaded ? (
            <div className="grid grid-cols-4 bg-sky-200 rounded-lg shadow-inner w-[268px]">
              {tiles.map((tile, index) => {
                if (tile === null) {
                  // Empty tile
                  return (
                    <PuzzleTile
                      key={index}
                      tile={tile}
                      index={index}
                      isSolved={isSolved}
                      onTileClick={handleTileClick}
                      onKeyDown={handleKeyDown}
                      className={`bg-sky-100 shadow-inner rounded
                        ${
                          isSolved
                            ? ''
                            : 'focus:outline-none focus:ring-1 focus:ring-sky-500'
                        }
                      `}
                      style={{
                        width: `${tileWidth}px`,
                        height: `${tileHeight}px`,
                      }}
                    >
                      <div />
                    </PuzzleTile>
                  );
                }
                // Calculate background position for the tile (1-based)
                const tileNum = tile - 1;
                const tileRow = Math.floor(tileNum / GRID_SIZE);
                const tileCol = tileNum % GRID_SIZE;
                return (
                  <PuzzleTile
                    key={index}
                    tile={tile}
                    index={index}
                    isSolved={isSolved}
                    onTileClick={handleTileClick}
                    onKeyDown={handleKeyDown}
                    className={`rounded cursor-pointer border border-sky-300 shadow bg-no-repeat
                      ${
                        isSolved
                          ? ''
                          : 'focus:outline-none focus:ring-1 focus:ring-orange-500 focus:shadow-[0_8px_16px_rgba(0,0,0,0.4)] focus:scale-105 focus:z-10 hover:shadow-[0_4px_8px_rgba(0,0,0,0.3)] hover:scale-102'
                      }
                    `}
                    style={{
                      width: `${tileWidth}px`,
                      height: `${tileHeight}px`,
                      backgroundImage: `url('${imagePath}')`,
                      backgroundSize: `${GRID_WIDTH}px ${tileHeight * GRID_SIZE}px`,
                      backgroundPosition: `-${tileCol * tileWidth}px -${tileRow * tileHeight}px`,
                    }}
                  >
                    <div />
                  </PuzzleTile>
                );
              })}
            </div>
          ) : (
            <svg
              width="268"
              height="268"
              viewBox="0 0 268 268"
              className="rounded-lg shadow-inner bg-sky-200"
            >
              <defs>
                <linearGradient
                  id="skeletonGradient"
                  x1="0%"
                  y1="0%"
                  x2="100%"
                  y2="100%"
                >
                  <stop offset="0%" stopColor="#d1d5db" stopOpacity="0.7">
                    <animate
                      attributeName="stop-opacity"
                      values="0.7;1;0.7"
                      dur="2s"
                      repeatCount="indefinite"
                    />
                  </stop>
                  <stop offset="100%" stopColor="#9ca3af" stopOpacity="0.5">
                    <animate
                      attributeName="stop-opacity"
                      values="0.5;0.8;0.5"
                      dur="2s"
                      repeatCount="indefinite"
                    />
                  </stop>
                </linearGradient>
              </defs>
              {Array.from({ length: 16 }).map((_, index) => {
                const row = Math.floor(index / 4);
                const col = index % 4;
                const x = col * 67;
                const y = row * 67;
                return (
                  <rect
                    key={index}
                    x={x + 2}
                    y={y + 2}
                    width="63"
                    height="63"
                    rx="4"
                    fill="url(#skeletonGradient)"
                    className="animate-pulse"
                  />
                );
              })}
            </svg>
          )}
          {isSolved && (
            <div className="absolute inset-0 flex items-center justify-center z-20">
              <div className="bg-gradient-to-r from-emerald-400 to-emerald-600 text-white font-bold text-2xl px-8 py-4 rounded-full shadow-2xl animate-bounce animate-glow opacity-95">
                🎉 You won! 🎉
              </div>
            </div>
          )}
        </div>
      </div>
      <PuzzleButtons
        shuffle={shuffle}
        handleClearRecords={handleClearRecords}
      />
    </div>
  );
};

export default PicturePuzzle;
