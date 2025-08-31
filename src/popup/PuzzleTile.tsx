import React from 'react';

export interface PuzzleTileProps {
  tile: number | null;
  index: number;
  isSolved: boolean;
  onTileClick: (index: number) => void;
  onKeyDown: (event: React.KeyboardEvent, index: number) => void;
  children?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  emptyTileClassName?: string;
  numberedTileClassName?: string;
}

export const PuzzleTile: React.FC<PuzzleTileProps> = ({
  tile,
  index,
  isSolved,
  onTileClick,
  onKeyDown,
  children,
  className = '',
  style = {},
  emptyTileClassName = '',
  numberedTileClassName = '',
}) => (
  <div
    data-tile-index={index}
    tabIndex={isSolved ? -1 : 0}
    role="button"
    aria-label={tile ? `Move tile ${tile}` : 'Empty space'}
    aria-disabled={isSolved}
    onClick={isSolved ? undefined : () => onTileClick(index)}
    onKeyDown={isSolved ? undefined : (e) => onKeyDown(e, index)}
    className={`
        ${tile ? numberedTileClassName : emptyTileClassName}
        ${className}
      `}
    style={style}
  >
    {children || tile}
  </div>
);
