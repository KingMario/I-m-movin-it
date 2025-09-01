import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

type Tile = number | null;

interface UsePuzzleGameOptions {
  gameName: string;
  storageKey: string;
  recordKey: string;
  onSolved?: () => void;
}

export const GRID_SIZE = 4;
export const TILE_COUNT = GRID_SIZE * GRID_SIZE;
export const FIFTEEN_PUZZLE_STORAGE_KEY = 'fifteenPuzzleTiles';
export const FIFTEEN_PUZZLE_RECORD_KEY = 'fifteenPuzzleRecords';
export const GRID_WIDTH = 268;
export const PICTURE_PUZZLE_STORAGE_KEY = 'picturePuzzleTiles';
export const PICTURE_PUZZLE_RECORD_KEY = 'picturePuzzleRecords';
export const USER_IMAGE_KEY = 'picturePuzzleUserImage';
export const DEFAULT_IMAGE = 'Van Gogh - Starry Night - Google Art Project.jpg';

export function useFifteenPuzzleGame({
  gameName,
  storageKey,
  recordKey,
  onSolved,
}: UsePuzzleGameOptions) {
  const [tiles, setTiles] = useState<Tile[]>([]);
  const [moves, setMoves] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [bestTime, setBestTime] = useState<number | undefined>();
  const [bestMoves, setBestMoves] = useState<number | undefined>();
  const didLoadRef = useRef(false);

  // storage helpers local to the hook
  const saveTilesToStorage = useCallback(
    async (tilesToSave: Tile[], movesToSave: number, elapsedToSave: number) => {
      const state = {
        tiles: tilesToSave,
        moves: movesToSave,
        elapsed: elapsedToSave,
      };
      try {
        await chrome.storage.local.set({ [storageKey]: JSON.stringify(state) });
      } catch {
        try {
          localStorage.setItem(storageKey, JSON.stringify(state));
        } catch {
          /* swallow quota errors here; caller may handle */
        }
      }
    },
    [storageKey]
  );

  const loadTilesFromStorage = useCallback(async () => {
    try {
      const result = await chrome.storage.local.get([storageKey]);
      if (result && result[storageKey]) {
        return JSON.parse(result[storageKey]);
      }
    } catch {
      const raw = localStorage.getItem(storageKey);
      if (raw) {
        return JSON.parse(raw);
      }
    }
    return null;
  }, [storageKey]);

  const saveRecordToStorage = useCallback(
    async (record: { bestTime?: number; bestMoves?: number }) => {
      try {
        await chrome.storage.local.set({ [recordKey]: JSON.stringify(record) });
      } catch {
        try {
          localStorage.setItem(recordKey, JSON.stringify(record));
        } catch {}
      }
    },
    [recordKey]
  );

  const loadRecordFromStorage = useCallback(async () => {
    try {
      const result = await chrome.storage.local.get([recordKey]);
      if (result && result[recordKey]) {
        return JSON.parse(result[recordKey]);
      }
    } catch {
      const raw = localStorage.getItem(recordKey);
      if (raw) {
        return JSON.parse(raw);
      }
    }
    return {};
  }, [recordKey]);

  // Handler to clear best records
  const handleClearRecords = useCallback(async () => {
    try {
      await chrome.storage.local.remove(recordKey);
    } catch {
      localStorage.removeItem(recordKey);
    }
    setBestTime(undefined);
    setBestMoves(undefined);
  }, [recordKey]);

  // Load tiles from storage on mount
  useEffect(() => {
    let mounted = true;
    (async () => {
      const saved = await loadTilesFromStorage();
      const record = await loadRecordFromStorage();
      if (mounted) {
        if (
          saved &&
          Array.isArray(saved.tiles) &&
          saved.tiles.length === TILE_COUNT
        ) {
          setTiles(saved.tiles);
          setMoves(saved.moves ?? 0);
          setElapsed(saved.elapsed ?? 0);
        } else {
          // initial shuffle
          const newTiles: Tile[] = Array.from(
            { length: TILE_COUNT - 1 },
            (_, i) => (i + 1) as unknown as Tile
          );
          newTiles.push(null);
          setTiles(newTiles);
        }
        if (record && record.bestTime) {
          setBestTime(record.bestTime);
        }
        if (record && record.bestMoves) {
          setBestMoves(record.bestMoves);
        }
        didLoadRef.current = true;
      }
    })();
    return () => {
      mounted = false;
    };
  }, [loadTilesFromStorage, loadRecordFromStorage]);

  // Save tiles to storage on unmount or when tiles change (after initial load)
  useEffect(() => {
    if (!didLoadRef.current) {
      return;
    }
    saveTilesToStorage(tiles, moves, elapsed);
    const handleBeforeUnload = () => {
      saveTilesToStorage(tiles, moves, elapsed);
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      saveTilesToStorage(tiles, moves, elapsed);
    };
  }, [tiles, moves, elapsed, saveTilesToStorage]);

  const shuffle = useCallback(() => {
    const newTiles: Tile[] = Array.from(
      { length: TILE_COUNT - 1 },
      (_, i) => (i + 1) as unknown as Tile
    );
    newTiles.push(null);
    for (let i = 0; i < 20; i++) {
      const indices = new Set<number>();
      while (indices.size < 3) {
        indices.add(Math.floor(Math.random() * (TILE_COUNT - 1)));
      }
      const [i1, i2, i3] = Array.from(indices);
      const tempA = newTiles[i1];
      const tempB = newTiles[i2];
      const tempC = newTiles[i3];
      newTiles[i1] = tempB;
      newTiles[i2] = tempC;
      newTiles[i3] = tempA;
    }
    setTiles(newTiles);
    setMoves(0);
    setElapsed(0);
    setTimerRunning(false);
    saveTilesToStorage(newTiles, 0, 0);
  }, [saveTilesToStorage]);

  const handleTileClick = useCallback(
    (index: number) => {
      const emptyIndex = tiles.indexOf(null);
      if (emptyIndex === -1) {
        return;
      }
      const clickedRow = Math.floor(index / GRID_SIZE);
      const clickedCol = index % GRID_SIZE;
      const emptyRow = Math.floor(emptyIndex / GRID_SIZE);
      const emptyCol = emptyIndex % GRID_SIZE;
      const newTiles = [...tiles];
      let moved = false;
      if (clickedRow === emptyRow) {
        const step = clickedCol < emptyCol ? 1 : -1;
        for (let i = emptyIndex; i !== index; i -= step) {
          newTiles[i] = newTiles[i - step];
        }
        newTiles[index] = null;
        moved = true;
      } else if (clickedCol === emptyCol) {
        const step = clickedRow < emptyRow ? GRID_SIZE : -GRID_SIZE;
        for (let i = emptyIndex; i !== index; i -= step) {
          newTiles[i] = newTiles[i - step];
        }
        newTiles[index] = null;
        moved = true;
      }
      if (moved) {
        if (!timerRunning) {
          setTimerRunning(true);
        }
        setTiles(newTiles);
        setMoves((m) => m + 1);
      }
    },
    [tiles, timerRunning]
  );

  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent, index: number) => {
      if (event.key === ' ') {
        event.preventDefault();
        handleTileClick(index);
      } else if (event.key.startsWith('Arrow')) {
        event.preventDefault();
        const row = Math.floor(index / 4);
        const col = index % 4;
        let newIndex = index;

        switch (event.key) {
          case 'ArrowUp':
            if (row > 0) {
              newIndex = (row - 1) * 4 + col;
            }
            break;
          case 'ArrowDown':
            if (row < 3) {
              newIndex = (row + 1) * 4 + col;
            }
            break;
          case 'ArrowLeft':
            if (col > 0) {
              newIndex = row * 4 + (col - 1);
            }
            break;
          case 'ArrowRight':
            if (col < 3) {
              newIndex = row * 4 + (col + 1);
            }
            break;
        }

        if (newIndex !== index) {
          // Focus the new tile after state update
          setTimeout(() => {
            const tileElement = document.querySelector(
              `[data-tile-index="${newIndex}"]`
            ) as HTMLElement;
            tileElement?.focus();
          }, 0);
        }
      }
    },
    [handleTileClick]
  );

  const isSolved = useMemo(() => {
    for (let i = 0; i < TILE_COUNT - 1; i++) {
      if (tiles[i] !== ((i + 1) as unknown as Tile)) {
        return false;
      }
    }
    return tiles[TILE_COUNT - 1] === null;
  }, [tiles]);

  useEffect(() => {
    const prevTitle = document.title;
    const formatTime = (secs?: number) =>
      secs === undefined
        ? '--:--'
        : `${Math.floor(secs / 60)
            .toString()
            .padStart(2, '0')}:${(secs % 60).toString().padStart(2, '0')}`;

    const updateTitle = () => {
      if (isSolved) {
        document.title = `${gameName} — Solved! ${formatTime(elapsed)} (${moves} moves)`;
      } else {
        document.title = `${gameName} — ${formatTime(elapsed)} — ${moves} moves`;
      }
    };

    updateTitle();
    return () => {
      document.title = prevTitle;
    };
  }, [elapsed, moves, isSolved]);

  // When solved, stop timer and update best records
  useEffect(() => {
    if (isSolved && timerRunning) {
      setTimerRunning(false);

      // Small delay to ensure the solved animation has started
      setTimeout(() => {
        const shuffleButton = document.querySelector(
          '[data-shuffle-button]'
        ) as HTMLElement;
        shuffleButton?.focus();
      }, 100);

      onSolved?.();

      (async () => {
        let updated = false;
        if (!bestTime || (elapsed > 0 && elapsed < bestTime)) {
          setBestTime(elapsed);
          updated = true;
        }
        if (!bestMoves || (moves > 0 && moves < bestMoves)) {
          setBestMoves(moves);
          updated = true;
        }
        if (updated) {
          await saveRecordToStorage({
            bestTime:
              !bestTime || (elapsed > 0 && elapsed < bestTime)
                ? elapsed
                : bestTime,
            bestMoves:
              !bestMoves || (moves > 0 && moves < bestMoves)
                ? moves
                : bestMoves,
          });
        }
      })();
    }
  }, [
    isSolved,
    elapsed,
    moves,
    bestMoves,
    bestTime,
    timerRunning,
    onSolved,
    saveRecordToStorage,
  ]);

  return {
    tiles,
    setTiles,
    moves,
    setMoves,
    timerRunning,
    setTimerRunning,
    elapsed,
    setElapsed,
    bestTime,
    bestMoves,
    handleClearRecords,
    shuffle,
    handleTileClick,
    handleKeyDown,
    isSolved,
  };
}
