interface CalculatorDisplayProps {
  equation: string;
  display: string;
}

const CalculatorDisplay = ({ equation, display }: CalculatorDisplayProps) => (
  <div className="calc-display">
    <div className="calc-equation">{equation || "\u00A0"}</div>
    <div className="calc-result">{display}</div>
  </div>
);

export default CalculatorDisplay;
