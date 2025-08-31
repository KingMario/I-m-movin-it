import React from 'react';

interface PuzzleButtonsProps {
  shuffle: () => void;
  handleClearRecords: () => void;
}

export const PuzzleButtons: React.FC<PuzzleButtonsProps> = ({
  shuffle,
  handleClearRecords,
}) => {
  return (
    <div className="mt-4">
      <button
        onClick={shuffle}
        data-shuffle-button
        className={`
          w-full p-2 rounded-lg text-orange-900 font-bold
          bg-[linear-gradient(to_bottom_right,_#f97316,_#fcd34d)]
          shadow-[1px_1px_1px_#9a3412,inset_2px_3px_5px_rgba(0,0,0,0.3),inset_-2px_-3px_5px_rgba(255,255,255,0.5)]
          hover:bg-[linear-gradient(to_bottom_right,_#fb923c,_#fde68a)]
          active:shadow-[inset_2px_2px_1px_#9a3412,inset_2px_3px_5px_rgba(0,0,0,0.3),inset_-2px_-3px_5px_rgba(255,255,255,0.5)]
        `}
      >
        Shuffle
      </button>
      <button
        onClick={handleClearRecords}
        className={`
          w-full mt-2 p-2 rounded-lg text-sky-900 font-bold
          bg-[linear-gradient(to_bottom_right,_#38bdf8,_#a7f3d0)]
          shadow-[1px_1px_1px_#0369a1,inset_2px_3px_5px_rgba(0,0,0,0.2),inset_-2px_-3px_5px_rgba(255,255,255,0.3)]
          hover:bg-[linear-gradient(to_bottom_right,_#0ea5e9,_#6ee7b7)]
          active:shadow-[inset_2px_2px_1px_#0369a1,inset_2px_3px_5px_rgba(0,0,0,0.2),inset_-2px_-3px_5px_rgba(255,255,255,0.3)]
        `}
      >
        Clear Best Records
      </button>
    </div>
  );
};
