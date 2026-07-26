import type { TetrisPiece } from '../../../utils/games/tetris/tetrisTypes';
import { joinClasses } from '../../../helpers/joinClasses';
import {
  activeCellClass,
  previewEmptyCellClass,
  previewGridClass,
} from '../../../styles/games/TetrisGame';

type PiecePreviewProps = {
  ariaLabel: string;
  cellClassName: string;
  piece: TetrisPiece;
};

export function PiecePreview({
  ariaLabel,
  cellClassName: baseCellClassName,
  piece,
}: PiecePreviewProps) {
  const previewGridStyle = {
    gridTemplateColumns: `repeat(${piece.shape[0].length}, minmax(0, 1fr))`,
  };

  return (
    <div
      className={previewGridClass}
      style={previewGridStyle}
      role="img"
      aria-label={ariaLabel}
    >
      {piece.shape.flatMap((row, y) =>
        row.map((cell, x) => {
          const cellKey = `${x}-${y}`;
          const cellClassName = joinClasses(
            baseCellClassName,
            cell ? activeCellClass : previewEmptyCellClass,
          );
          const previewCellKind = cell ? 'next' : 'preview-empty';

          return (
            <div
              key={cellKey}
              className={cellClassName}
              data-cell-kind={previewCellKind}
            />
          );
        }),
      )}
    </div>
  );
}
