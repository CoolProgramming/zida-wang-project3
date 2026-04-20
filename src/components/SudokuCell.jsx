function SudokuCell({
  value,
  row,
  col,
  fixed,
  selected,
  incorrect,
  boxRows,
  boxCols,
  disabled,
  onSelect,
  onChange,
}) {
  const classNames = [
    'cell',
    fixed ? 'cell-fixed' : '',
    selected ? 'cell-selected' : '',
    incorrect ? 'cell-incorrect' : '',
    disabled ? 'cell-disabled' : '',
    (col + 1) % boxCols === 0 && col !== 0 ? 'cell-right-bold' : '',
    (row + 1) % boxRows === 0 && row !== 0 ? 'cell-bottom-bold' : '',
  ].filter(Boolean).join(' ');

  return (
    <input
      className={classNames}
      type="text"
      inputMode="numeric"
      maxLength="1"
      value={value === 0 ? '' : value}
      disabled={fixed || disabled}
      onFocus={() => onSelect(row, col)}
      onClick={() => onSelect(row, col)}
      onChange={(event) => onChange(row, col, event.target.value)}
    />
  );
}

export default SudokuCell;
