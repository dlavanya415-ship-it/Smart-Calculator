import { useEffect, useState, useCallback } from "react";
import CalculatorDisplay from "@/components/calculator/CalculatorDisplay";
import CalculatorHistory, { HistoryEntry } from "@/components/calculator/CalculatorHistory";
import ScientificButtons from "@/components/calculator/ScientificButtons";

const Index = () => {
  const [display, setDisplay] = useState("0");
  const [equation, setEquation] = useState("");
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [scientific, setScientific] = useState(false);
  const [animate, setAnimate] = useState(false);

  useEffect(() => {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css";
    document.head.appendChild(link);

    const icons = document.createElement("link");
    icons.rel = "stylesheet";
    icons.href = "https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css";
    document.head.appendChild(icons);

    const font = document.createElement("link");
    font.rel = "stylesheet";
    font.href = "https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700;800;900&display=swap";
    document.head.appendChild(font);

    return () => {
      document.head.removeChild(link);
      document.head.removeChild(icons);
      document.head.removeChild(font);
    };
  }, []);

  const factorial = (n: number): number => {
    if (n < 0) return NaN;
    if (n === 0 || n === 1) return 1;
    let r = 1;
    for (let i = 2; i <= n; i++) r *= i;
    return r;
  };

  const evaluate = useCallback((expr: string): string => {
    try {
      let sanitized = expr
        .replace(/sin\(/g, "Math.sin((Math.PI/180)*")
        .replace(/cos\(/g, "Math.cos((Math.PI/180)*")
        .replace(/tan\(/g, "Math.tan((Math.PI/180)*")
        .replace(/sqrt\(/g, "Math.sqrt(")
        .replace(/log\(/g, "Math.log10(")
        .replace(/ln\(/g, "Math.log(")
        .replace(/π/g, "Math.PI")
        .replace(/e(?![a-zA-Z])/g, "Math.E")
        .replace(/mod/g, "%");
      const result = Function('"use strict"; return (' + sanitized + ")")();
      if (typeof result !== "number" || !isFinite(result)) return "Error";
      return String(Number(result.toFixed(10)));
    } catch {
      return "Error";
    }
  }, []);

  const addHistory = useCallback((expression: string, result: string) => {
    setHistory((prev) => [{ expression, result }, ...prev].slice(0, 30));
  }, []);

  const handleButton = useCallback((value: string) => {
    setAnimate(true);
    setTimeout(() => setAnimate(false), 150);

    if (value === "C") {
      setDisplay("0");
      setEquation("");
    } else if (value === "⌫") {
      setDisplay((prev) => (prev.length <= 1 ? "0" : prev.slice(0, -1)));
    } else if (value === "=") {
      const fullExpr = equation + display;
      const result = evaluate(fullExpr);
      addHistory(fullExpr, result);
      setDisplay(result);
      setEquation("");
    } else if (["+", "-", "*", "/"].includes(value)) {
      setEquation(display === "Error" ? "0" + value : (equation ? equation + display : display) + value);
      setDisplay("0");
    } else {
      setDisplay((prev) => (prev === "0" || prev === "Error" ? value : prev + value));
    }
  }, [display, equation, evaluate, addHistory]);

  const handleScientific = useCallback((fn: string) => {
    setAnimate(true);
    setTimeout(() => setAnimate(false), 150);

    if (fn === "pi") { setDisplay((prev) => (prev === "0" ? "π" : prev + "π")); return; }
    if (fn === "euler") { setDisplay((prev) => (prev === "0" ? "e" : prev + "e")); return; }
    if (fn === "(" || fn === ")") { setDisplay((prev) => (prev === "0" ? fn : prev + fn)); return; }
    if (fn === "pow") { setDisplay((prev) => prev + "**"); return; }
    if (fn === "mod") { setDisplay((prev) => prev + "mod"); return; }
    if (fn === "percent") {
      const result = evaluate(display + "/100");
      addHistory(display + "%", result);
      setDisplay(result);
      return;
    }
    if (fn === "pow2") {
      const result = evaluate(display + "**2");
      addHistory(display + "²", result);
      setDisplay(result);
      return;
    }
    if (fn === "fact") {
      const n = parseFloat(display);
      const result = Number.isInteger(n) && n >= 0 ? String(factorial(n)) : "Error";
      addHistory(display + "!", result);
      setDisplay(result);
      return;
    }
    if (fn === "inv") {
      const result = evaluate("1/(" + display + ")");
      addHistory("1/" + display, result);
      setDisplay(result);
      return;
    }
    // sin, cos, tan, sqrt, log, ln
    const result = evaluate(fn + "(" + display + ")");
    addHistory(fn + "(" + display + ")", result);
    setDisplay(result);
  }, [display, evaluate, addHistory]);

  // Keyboard support
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const key = e.key;
      if (/^[0-9.]$/.test(key)) { handleButton(key); e.preventDefault(); }
      else if (["+", "-", "*", "/"].includes(key)) { handleButton(key); e.preventDefault(); }
      else if (key === "Enter" || key === "=") { handleButton("="); e.preventDefault(); }
      else if (key === "Escape") { handleButton("C"); e.preventDefault(); }
      else if (key === "Backspace") { handleButton("⌫"); e.preventDefault(); }
      else if (key === "%") { handleScientific("percent"); e.preventDefault(); }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleButton, handleScientific]);

  const scrollToCalc = () => {
    document.getElementById("calculator")?.scrollIntoView({ behavior: "smooth" });
  };

  const buttons = [
    ["7", "8", "9", "/"],
    ["4", "5", "6", "*"],
    ["1", "2", "3", "-"],
    ["0", ".", "=", "+"],
  ];

  return (
    <div style={{ fontFamily: "'Poppins', sans-serif" }}>
      <style>{`
        /* ===== HERO ===== */
        .hero-section {
          background: linear-gradient(135deg, #0a0a1a 0%, #1a0a3e 30%, #0d1b3e 60%, #0a0a1a 100%);
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          text-align: center;
          color: #fff;
          position: relative;
          overflow: hidden;
        }
        .hero-section::before {
          content: '';
          position: absolute;
          width: 800px; height: 800px;
          background: radial-gradient(circle, rgba(110,72,255,0.2), transparent 60%);
          top: -200px; right: -200px;
          border-radius: 50%;
          animation: heroFloat 8s ease-in-out infinite;
        }
        .hero-section::after {
          content: '';
          position: absolute;
          width: 600px; height: 600px;
          background: radial-gradient(circle, rgba(0,210,255,0.12), transparent 60%);
          bottom: -150px; left: -150px;
          border-radius: 50%;
          animation: heroFloat 10s ease-in-out infinite reverse;
        }
        @keyframes heroFloat {
          0%, 100% { transform: translateY(0) scale(1); }
          50% { transform: translateY(-40px) scale(1.05); }
        }
        .hero-badge {
          display: inline-block;
          padding: 6px 20px;
          border-radius: 50px;
          background: rgba(110,72,255,0.15);
          border: 1px solid rgba(110,72,255,0.3);
          color: #c4b5fd;
          font-size: 0.85rem;
          font-weight: 500;
          margin-bottom: 28px;
          backdrop-filter: blur(10px);
        }
        .hero-title {
          font-size: 4rem;
          font-weight: 900;
          margin-bottom: 20px;
          line-height: 1.1;
          letter-spacing: -1px;
        }
        @media (max-width: 768px) { .hero-title { font-size: 2.5rem; } }
        .hero-gradient-text {
          background: linear-gradient(135deg, #6e48ff 0%, #00d2ff 50%, #6e48ff 100%);
          background-size: 200% auto;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          animation: gradientShift 4s ease infinite;
        }
        @keyframes gradientShift {
          0%, 100% { background-position: 0% center; }
          50% { background-position: 200% center; }
        }
        .hero-subtitle {
          font-size: 1.2rem;
          opacity: 0.7;
          max-width: 520px;
          margin: 0 auto 40px;
          font-weight: 300;
          line-height: 1.7;
        }
        .hero-btn {
          background: linear-gradient(135deg, #6e48ff, #00d2ff);
          border: none;
          padding: 16px 44px;
          font-size: 1.1rem;
          font-weight: 600;
          border-radius: 50px;
          color: #fff;
          cursor: pointer;
          transition: all 0.3s;
          position: relative;
          overflow: hidden;
          font-family: inherit;
        }
        .hero-btn::before {
          content: '';
          position: absolute;
          top: 0; left: -100%;
          width: 100%; height: 100%;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent);
          transition: left 0.5s;
        }
        .hero-btn:hover::before { left: 100%; }
        .hero-btn:hover {
          transform: translateY(-3px);
          box-shadow: 0 16px 40px rgba(110,72,255,0.4);
          color: #fff;
        }
        .hero-stats {
          display: flex;
          justify-content: center;
          gap: 48px;
          margin-top: 60px;
        }
        .hero-stat-number { font-size: 2rem; font-weight: 800; color: #fff; }
        .hero-stat-label { font-size: 0.8rem; color: rgba(255,255,255,0.4); text-transform: uppercase; letter-spacing: 1px; }

        /* ===== CALCULATOR SECTION ===== */
        .calc-section {
          background: linear-gradient(180deg, #0a0a1a 0%, #111133 50%, #0a0a1a 100%);
          padding: 120px 0;
          position: relative;
        }
        .calc-section::before {
          content: '';
          position: absolute;
          top: 0; left: 0; right: 0; bottom: 0;
          background: url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.015'%3E%3Ccircle cx='30' cy='30' r='1'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E");
          pointer-events: none;
        }
        .calc-card {
          background: rgba(255,255,255,0.04);
          backdrop-filter: blur(24px);
          -webkit-backdrop-filter: blur(24px);
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 32px;
          box-shadow:
            0 32px 100px rgba(0,0,0,0.5),
            inset 0 1px 0 rgba(255,255,255,0.08),
            0 0 80px rgba(110,72,255,0.08);
          padding: 40px 32px;
          max-width: 480px;
          margin: 0 auto;
          position: relative;
          z-index: 1;
        }
        .calc-card-glow {
          position: absolute;
          top: -1px; left: -1px; right: -1px; bottom: -1px;
          border-radius: 33px;
          background: linear-gradient(135deg, rgba(110,72,255,0.2), transparent 50%, rgba(0,210,255,0.15));
          z-index: -1;
          opacity: 0;
          transition: opacity 0.5s;
        }
        .calc-card:hover .calc-card-glow { opacity: 1; }

        /* Display */
        .calc-display {
          background: rgba(0,0,0,0.5);
          border-radius: 20px;
          padding: 28px;
          margin-bottom: 24px;
          text-align: right;
          min-height: 110px;
          display: flex;
          flex-direction: column;
          justify-content: flex-end;
          border: 1px solid rgba(255,255,255,0.04);
          position: relative;
          overflow: hidden;
        }
        .calc-display::after {
          content: '';
          position: absolute;
          top: 0; left: 0; right: 0;
          height: 1px;
          background: linear-gradient(90deg, transparent, rgba(110,72,255,0.3), transparent);
        }
        .calc-equation {
          color: rgba(255,255,255,0.35);
          font-size: 0.9rem;
          margin-bottom: 6px;
          min-height: 1.2em;
          font-weight: 300;
        }
        .calc-result {
          color: #fff;
          font-size: 2.6rem;
          font-weight: 700;
          word-break: break-all;
          text-shadow: 0 0 30px rgba(110,72,255,0.25);
          transition: all 0.15s;
          line-height: 1.2;
        }
        .calc-result.animate {
          transform: scale(1.02);
          text-shadow: 0 0 40px rgba(110,72,255,0.5);
        }

        /* Buttons */
        .calc-btn {
          width: 100%;
          padding: 18px 0;
          font-size: 1.25rem;
          font-weight: 600;
          border: none;
          border-radius: 16px;
          cursor: pointer;
          transition: all 0.15s cubic-bezier(0.4, 0, 0.2, 1);
          background: rgba(255,255,255,0.06);
          color: #e0e0e0;
          backdrop-filter: blur(10px);
          border: 1px solid rgba(255,255,255,0.04);
          font-family: inherit;
          position: relative;
          overflow: hidden;
        }
        .calc-btn::after {
          content: '';
          position: absolute;
          top: 50%; left: 50%;
          width: 0; height: 0;
          background: rgba(255,255,255,0.1);
          border-radius: 50%;
          transition: all 0.4s;
          transform: translate(-50%, -50%);
        }
        .calc-btn:active::after { width: 200px; height: 200px; opacity: 0; }
        .calc-btn:hover {
          background: rgba(255,255,255,0.12);
          transform: translateY(-2px);
          box-shadow: 0 8px 25px rgba(0,0,0,0.2);
          color: #fff;
        }
        .calc-btn:active { transform: scale(0.96); }

        .calc-btn-op {
          background: linear-gradient(135deg, rgba(110,72,255,0.35), rgba(110,72,255,0.2));
          color: #c4b5fd;
          border: 1px solid rgba(110,72,255,0.2);
        }
        .calc-btn-op:hover {
          background: linear-gradient(135deg, rgba(110,72,255,0.55), rgba(110,72,255,0.35));
          color: #fff;
          box-shadow: 0 8px 25px rgba(110,72,255,0.2);
        }
        .calc-btn-eq {
          background: linear-gradient(135deg, #6e48ff, #00d2ff);
          color: #fff;
          box-shadow: 0 6px 25px rgba(110,72,255,0.3);
          font-size: 1.4rem;
        }
        .calc-btn-eq:hover {
          background: linear-gradient(135deg, #5a35e0, #00b4d8);
          box-shadow: 0 10px 35px rgba(110,72,255,0.5);
          transform: translateY(-2px);
        }
        .calc-btn-clear {
          background: linear-gradient(135deg, rgba(255,77,109,0.35), rgba(255,77,109,0.2));
          color: #fda4af;
          border: 1px solid rgba(255,77,109,0.2);
        }
        .calc-btn-clear:hover {
          background: linear-gradient(135deg, rgba(255,77,109,0.55), rgba(255,77,109,0.35));
          color: #fff;
          box-shadow: 0 8px 25px rgba(255,77,109,0.2);
        }
        .calc-btn-back {
          background: rgba(255,255,255,0.04);
          color: #999;
        }
        .calc-btn-back:hover { background: rgba(255,255,255,0.1); color: #fff; }

        .calc-btn-sci {
          padding: 13px 0;
          font-size: 0.88rem;
          font-weight: 500;
          background: rgba(110,72,255,0.1);
          color: #b8a4ff;
          border: 1px solid rgba(110,72,255,0.12);
        }
        .calc-btn-sci:hover {
          background: rgba(110,72,255,0.25);
          color: #fff;
          box-shadow: 0 4px 15px rgba(110,72,255,0.15);
        }

        .scientific-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 8px;
          margin-bottom: 16px;
          animation: slideDown 0.3s ease;
        }
        @keyframes slideDown {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }

        /* Mode Toggle */
        .mode-toggle {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 4px;
          margin-bottom: 22px;
          background: rgba(0,0,0,0.3);
          border-radius: 14px;
          padding: 4px;
          border: 1px solid rgba(255,255,255,0.05);
        }
        .mode-toggle-btn {
          background: none;
          border: none;
          color: rgba(255,255,255,0.4);
          padding: 10px 24px;
          border-radius: 11px;
          cursor: pointer;
          font-size: 0.85rem;
          font-weight: 500;
          transition: all 0.25s;
          font-family: inherit;
          flex: 1;
          text-align: center;
        }
        .mode-toggle-btn.active {
          background: linear-gradient(135deg, rgba(110,72,255,0.5), rgba(0,210,255,0.3));
          color: #fff;
          box-shadow: 0 4px 15px rgba(110,72,255,0.2);
        }
        .mode-toggle-btn:hover:not(.active) { color: rgba(255,255,255,0.7); }

        /* History */
        .calc-history {
          margin-top: 24px;
          background: rgba(0,0,0,0.3);
          border-radius: 18px;
          padding: 18px;
          border: 1px solid rgba(255,255,255,0.04);
        }
        .calc-history-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 14px;
          padding-bottom: 12px;
          border-bottom: 1px solid rgba(255,255,255,0.06);
        }
        .calc-history-clear {
          background: rgba(255,77,109,0.15);
          border: none;
          color: rgba(255,77,109,0.8);
          cursor: pointer;
          font-size: 0.78rem;
          font-family: inherit;
          transition: all 0.2s;
          padding: 4px 12px;
          border-radius: 8px;
        }
        .calc-history-clear:hover { background: rgba(255,77,109,0.25); color: #ff4d6d; }
        .calc-history-list { max-height: 200px; overflow-y: auto; }
        .calc-history-list::-webkit-scrollbar { width: 4px; }
        .calc-history-list::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 2px; }
        .calc-history-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 10px 12px;
          border-radius: 12px;
          cursor: pointer;
          transition: all 0.2s;
          margin-bottom: 4px;
        }
        .calc-history-item:hover {
          background: rgba(255,255,255,0.06);
          transform: translateX(4px);
        }
        .calc-history-expr { color: rgba(255,255,255,0.35); font-size: 0.82rem; font-weight: 300; }
        .calc-history-res { color: #00d2ff; font-weight: 600; font-size: 0.92rem; }

        .keyboard-hint {
          text-align: center;
          color: rgba(255,255,255,0.2);
          font-size: 0.75rem;
          margin-top: 18px;
          letter-spacing: 0.5px;
        }

        /* ===== FEATURES ===== */
        .features-section {
          padding: 120px 0;
          background: linear-gradient(180deg, #fafbff 0%, #f0f2ff 100%);
        }
        .feature-card {
          text-align: center;
          padding: 44px 28px;
          border-radius: 24px;
          transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
          background: #fff;
          border: 1px solid rgba(110,72,255,0.08);
          position: relative;
          overflow: hidden;
        }
        .feature-card::before {
          content: '';
          position: absolute;
          top: 0; left: 0; right: 0;
          height: 3px;
          background: linear-gradient(90deg, #6e48ff, #00d2ff);
          opacity: 0;
          transition: opacity 0.3s;
        }
        .feature-card:hover {
          transform: translateY(-12px);
          box-shadow: 0 24px 60px rgba(110,72,255,0.1);
        }
        .feature-card:hover::before { opacity: 1; }
        .feature-icon {
          width: 76px; height: 76px;
          border-radius: 22px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          font-size: 1.8rem;
          color: #fff;
          margin-bottom: 24px;
        }

        /* ===== HOW TO USE ===== */
        .howto-section { padding: 120px 0; background: #fff; }
        .step-card {
          text-align: center;
          padding: 40px 24px;
          border-radius: 24px;
          background: linear-gradient(135deg, #fafbff, #f4f0ff);
          border: 1px solid rgba(110,72,255,0.06);
          transition: all 0.3s;
          height: 100%;
        }
        .step-card:hover { transform: translateY(-6px); box-shadow: 0 16px 40px rgba(110,72,255,0.06); }
        .step-circle {
          width: 60px; height: 60px;
          border-radius: 18px;
          background: linear-gradient(135deg, #6e48ff, #00d2ff);
          color: #fff;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          font-size: 1.4rem;
          font-weight: 800;
          margin-bottom: 20px;
        }

        /* ===== ABOUT ===== */
        .about-section {
          padding: 120px 0;
          background: linear-gradient(180deg, #f0f2ff 0%, #fafbff 100%);
        }
        .about-card {
          background: #fff;
          border-radius: 28px;
          padding: 60px 48px;
          box-shadow: 0 20px 60px rgba(0,0,0,0.04);
          border: 1px solid rgba(110,72,255,0.06);
          max-width: 750px;
          margin: 0 auto;
          text-align: center;
        }

        /* ===== FOOTER ===== */
        .footer-section {
          background: linear-gradient(135deg, #0a0a1a, #1a0a3e, #0d1b3e);
          color: rgba(255,255,255,0.4);
          padding: 60px 0 36px;
        }
        .footer-section a {
          color: rgba(255,255,255,0.4);
          font-size: 1.4rem;
          margin: 0 14px;
          transition: all 0.3s;
          text-decoration: none;
          display: inline-flex;
          width: 48px; height: 48px;
          align-items: center; justify-content: center;
          border-radius: 14px;
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(255,255,255,0.06);
        }
        .footer-section a:hover {
          color: #00d2ff;
          background: rgba(0,210,255,0.1);
          border-color: rgba(0,210,255,0.2);
          transform: translateY(-3px);
        }

        .section-title {
          font-weight: 800;
          margin-bottom: 16px;
          letter-spacing: -0.5px;
        }
        .section-subtitle {
          color: #888;
          max-width: 600px;
          margin: 0 auto 56px;
          font-weight: 300;
          font-size: 1.05rem;
        }
      `}</style>

      {/* Hero */}
      <section className="hero-section">
        <div className="container position-relative" style={{ zIndex: 1 }}>
          <div className="hero-badge">
            <i className="bi bi-stars" style={{ marginRight: 6 }} />Advanced Scientific Calculator
          </div>
          <h1 className="hero-title">
            Smart <span className="hero-gradient-text">Calculator</span>
          </h1>
          <p className="hero-subtitle">
            Fast, accurate, and elegant calculations — with scientific mode, keyboard support, and a beautiful interface.
          </p>
          <button className="hero-btn" onClick={scrollToCalc}>
            <i className="bi bi-calculator" style={{ marginRight: 8 }} />Start Calculating
          </button>
          <div className="hero-stats">
            <div>
              <div className="hero-stat-number">16+</div>
              <div className="hero-stat-label">Functions</div>
            </div>
            <div>
              <div className="hero-stat-number">∞</div>
              <div className="hero-stat-label">Calculations</div>
            </div>
            <div>
              <div className="hero-stat-number">0ms</div>
              <div className="hero-stat-label">Latency</div>
            </div>
          </div>
        </div>
      </section>

      {/* Calculator */}
      <section className="calc-section" id="calculator">
        <div className="container">
          <h2 className="text-center section-title" style={{ fontSize: "2.4rem", color: "#fff" }}>
            <i className="bi bi-calculator-fill" style={{ marginRight: 12, fontSize: "0.85em", opacity: 0.6 }} />
            Calculator
          </h2>
          <p className="text-center" style={{ color: "rgba(255,255,255,0.4)", maxWidth: 500, margin: "0 auto 56px", fontWeight: 300 }}>
            Perform standard or scientific calculations with precision
          </p>
          <div className="calc-card">
            <div className="calc-card-glow" />

            <CalculatorDisplay equation={equation} display={display} />

            {/* Mode toggle */}
            <div className="mode-toggle">
              <button className={`mode-toggle-btn ${!scientific ? "active" : ""}`} onClick={() => setScientific(false)}>
                <i className="bi bi-grid-3x3-gap" style={{ marginRight: 6 }} />Standard
              </button>
              <button className={`mode-toggle-btn ${scientific ? "active" : ""}`} onClick={() => setScientific(true)}>
                <i className="bi bi-mortarboard" style={{ marginRight: 6 }} />Scientific
              </button>
            </div>

            {/* Scientific buttons */}
            {scientific && <ScientificButtons onFunction={handleScientific} />}

            {/* Standard buttons */}
            {buttons.map((row, ri) => (
              <div className="row g-2 mb-2" key={ri}>
                {row.map((btn) => (
                  <div className="col-3" key={btn}>
                    <button
                      className={`calc-btn ${["/", "*", "-", "+"].includes(btn) ? "calc-btn-op" : btn === "=" ? "calc-btn-eq" : ""}`}
                      onClick={() => handleButton(btn)}
                    >
                      {btn}
                    </button>
                  </div>
                ))}
              </div>
            ))}
            <div className="row g-2">
              <div className="col-6">
                <button className="calc-btn calc-btn-clear" onClick={() => handleButton("C")}>
                  <i className="bi bi-x-circle" style={{ marginRight: 6 }} />C
                </button>
              </div>
              <div className="col-6">
                <button className="calc-btn calc-btn-back" onClick={() => handleButton("⌫")}>
                  <i className="bi bi-backspace" />
                </button>
              </div>
            </div>

            {/* History */}
            <CalculatorHistory
              history={history}
              onClear={() => setHistory([])}
              onSelect={(entry) => setDisplay(entry.result)}
            />

            <div className="keyboard-hint">
              <i className="bi bi-keyboard" style={{ marginRight: 6 }} />
              Type numbers, operators, Enter, Esc, Backspace
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="features-section">
        <div className="container">
          <h2 className="text-center section-title" style={{ fontSize: "2.4rem", color: "#1a1a2e" }}>
            Powerful Features
          </h2>
          <p className="text-center section-subtitle">Everything you need in a modern calculator</p>
          <div className="row g-4">
            {[
              { icon: "bi-lightning-charge-fill", bg: "linear-gradient(135deg,#6e48ff,#8b6aff)", title: "Blazing Fast", desc: "Instant real-time calculations with zero delay. Results appear as you type." },
              { icon: "bi-phone-fill", bg: "linear-gradient(135deg,#00d2ff,#00b4d8)", title: "Fully Responsive", desc: "Pixel-perfect on every device — desktop, tablet, and mobile." },
              { icon: "bi-mortarboard-fill", bg: "linear-gradient(135deg,#ff4d6d,#ff758f)", title: "Scientific Mode", desc: "Trigonometry, logarithms, factorials, powers, and more with one toggle." },
              { icon: "bi-keyboard-fill", bg: "linear-gradient(135deg,#10b981,#34d399)", title: "Keyboard Support", desc: "Use your keyboard for lightning-fast input — numbers, operators, and shortcuts." },
              { icon: "bi-clock-history", bg: "linear-gradient(135deg,#f59e0b,#fbbf24)", title: "History Tracking", desc: "Every calculation is saved. Click any past result to reuse it instantly." },
              { icon: "bi-shield-check", bg: "linear-gradient(135deg,#8b5cf6,#a78bfa)", title: "Error Handling", desc: "Smart input validation prevents errors and keeps your workflow smooth." },
            ].map((f, i) => (
              <div className="col-md-4" key={i}>
                <div className="feature-card h-100">
                  <div className="feature-icon" style={{ background: f.bg }}>
                    <i className={`bi ${f.icon}`} />
                  </div>
                  <h5 style={{ fontWeight: 700, marginBottom: 12, color: "#1a1a2e" }}>{f.title}</h5>
                  <p style={{ color: "#777", fontSize: "0.95rem", lineHeight: 1.7 }}>{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How to Use */}
      <section className="howto-section">
        <div className="container">
          <h2 className="text-center section-title" style={{ fontSize: "2.4rem", color: "#1a1a2e" }}>How It Works</h2>
          <p className="text-center section-subtitle">Get started in three simple steps</p>
          <div className="row g-4 justify-content-center">
            {[
              { step: "1", icon: "bi-input-cursor-text", title: "Enter Values", desc: "Tap buttons or use your keyboard to input numbers and expressions." },
              { step: "2", icon: "bi-sliders", title: "Choose Mode", desc: "Use Standard for basics or toggle Scientific for advanced functions." },
              { step: "3", icon: "bi-check2-circle", title: "Get Results", desc: "Hit equals — results appear instantly and are saved to history." },
            ].map((s, i) => (
              <div className="col-md-4" key={i}>
                <div className="step-card">
                  <div className="step-circle">{s.step}</div>
                  <h5 style={{ fontWeight: 700, marginBottom: 10, color: "#1a1a2e" }}>{s.title}</h5>
                  <p style={{ color: "#777", fontSize: "0.95rem", lineHeight: 1.7 }}>{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About */}
      <section className="about-section">
        <div className="container">
          <div className="about-card">
            <h2 className="section-title" style={{ fontSize: "2.2rem", color: "#1a1a2e" }}>About Smart Calculator</h2>
            <p style={{ color: "#666", fontSize: "1.05rem", lineHeight: 1.9, marginBottom: 0, maxWidth: 580, margin: "0 auto" }}>
              Smart Calculator is a modern, professionally crafted web application built with React and Bootstrap 5.
              Featuring scientific mode with 16+ functions, full keyboard support, persistent calculation history,
              and a stunning glassmorphism design — it's the last calculator you'll ever need.
              Whether you're a student, engineer, or professional, Smart Calculator delivers precision with elegance.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer-section">
        <div className="container text-center">
          <div style={{ marginBottom: 28 }}>
            <a href="#" aria-label="GitHub"><i className="bi bi-github" /></a>
            <a href="#" aria-label="Twitter"><i className="bi bi-twitter-x" /></a>
            <a href="#" aria-label="LinkedIn"><i className="bi bi-linkedin" /></a>
            <a href="#" aria-label="Instagram"><i className="bi bi-instagram" /></a>
          </div>
          <p style={{ fontSize: "0.85rem", margin: 0, fontWeight: 300 }}>
            © 2026 Smart Calculator. Crafted with <span style={{ color: "#ff4d6d" }}>❤</span> — All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
