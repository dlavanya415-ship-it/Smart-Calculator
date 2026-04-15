interface ScientificButtonsProps {
  onFunction: (fn: string) => void;
}

const scientificFns = [
  { label: "sin", fn: "sin" },
  { label: "cos", fn: "cos" },
  { label: "tan", fn: "tan" },
  { label: "√", fn: "sqrt" },
  { label: "x²", fn: "pow2" },
  { label: "xʸ", fn: "pow" },
  { label: "log", fn: "log" },
  { label: "ln", fn: "ln" },
  { label: "%", fn: "percent" },
  { label: "mod", fn: "mod" },
  { label: "π", fn: "pi" },
  { label: "e", fn: "euler" },
  { label: "(", fn: "(" },
  { label: ")", fn: ")" },
  { label: "!", fn: "fact" },
  { label: "1/x", fn: "inv" },
];

const ScientificButtons = ({ onFunction }: ScientificButtonsProps) => (
  <div className="scientific-grid">
    {scientificFns.map((s) => (
      <button
        key={s.fn}
        className="calc-btn calc-btn-sci"
        onClick={() => onFunction(s.fn)}
      >
        {s.label}
      </button>
    ))}
  </div>
);

export default ScientificButtons;
