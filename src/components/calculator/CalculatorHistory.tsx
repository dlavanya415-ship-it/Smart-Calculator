export interface HistoryEntry {
  expression: string;
  result: string;
}

interface CalculatorHistoryProps {
  history: HistoryEntry[];
  onClear: () => void;
  onSelect: (entry: HistoryEntry) => void;
}

const CalculatorHistory = ({ history, onClear, onSelect }: CalculatorHistoryProps) => {
  if (history.length === 0) return null;

  return (
    <div className="calc-history">
      <div className="calc-history-header">
        <span style={{ fontWeight: 600, fontSize: "0.95rem", color: "#fff" }}>
          <i className="bi bi-clock-history" style={{ marginRight: 8 }} />History
        </span>
        <button className="calc-history-clear" onClick={onClear}>Clear</button>
      </div>
      <div className="calc-history-list">
        {history.map((entry, i) => (
          <div
            key={i}
            className="calc-history-item"
            onClick={() => onSelect(entry)}
            title="Click to reuse result"
          >
            <span className="calc-history-expr">{entry.expression}</span>
            <span className="calc-history-res">= {entry.result}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CalculatorHistory;
