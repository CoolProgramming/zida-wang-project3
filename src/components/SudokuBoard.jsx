import SudokuCell from './SudokuCell.jsx';
import { useSudoku } from '../context/SudokuContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';

function SudokuBoard() {
  const { user } = useAuth();
  const {
    board,
    fixedCells,
    selectedCell,
    conflicts,
    boxRows,
    boxCols,
    complete,
    selectCell,
    updateCell,
  } = useSudoku();

  if (!board.length) return null;

  return (
    <div className="board-wrap">
      <div className="board" style={{ gridTemplateColumns: `repeat(${board.length}, 1fr)` }}>
        {board.map((row, rowIndex) => row.map((value, colIndex) => (
          <SudokuCell
            key={`${rowIndex}-${colIndex}`}
            value={value}
            row={rowIndex}
            col={colIndex}
            fixed={fixedCells[rowIndex][colIndex]}
            selected={selectedCell?.row === rowIndex && selectedCell?.col === colIndex}
            incorrect={conflicts[rowIndex][colIndex]}
            boxRows={boxRows}
            boxCols={boxCols}
            disabled={!user || complete}
            onSelect={selectCell}
            onChange={updateCell}
          />
        )))}
      </div>
      {!user && <p className="muted centered">Log in to interact with the board.</p>}
    </div>
  );
}

export default SudokuBoard;
