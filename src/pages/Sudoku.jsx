// src/pages/Sudoku.jsx
import { useState, useEffect } from "react";
import { generateSudoku, isValid } from "../utils/SudokuLogic";
import { RotateCcw } from "lucide-react";

const MCQS = [
  { q: "What is 5 + 7?", a: ["10", "12", "14", "15"], correct: 1 },
  { q: "Which planet is known as the Red Planet?", a: ["Earth", "Mars", "Venus", "Jupiter"], correct: 1 },
  { q: "What is the capital of India?", a: ["Mumbai", "Delhi", "Kolkata", "Chennai"], correct: 1 },
  { q: "How many days are in a leap year?", a: ["365", "364", "366", "360"], correct: 2 }
];

const Sudoku = () => {
  const [grid, setGrid] = useState([]);
  const [initial, setInitial] = useState([]);
  const [history, setHistory] = useState([]);
  const [errors, setErrors] = useState([]);
  const [mistakes, setMistakes] = useState(0);
  const [status, setStatus] = useState("playing");
  const [warning, setWarning] = useState("");
  const [currentMCQ, setCurrentMCQ] = useState(null);

  const startNewGame = (difficulty = "Basic") => {
    const { startingBoard } = generateSudoku(difficulty);

    setGrid(startingBoard);
    setInitial(startingBoard.map(row => [...row]));
    setHistory([]);
    setErrors(Array.from({ length: 9 }, () => Array(9).fill(false)));
    setMistakes(0);
    setStatus("playing");
    setWarning("");
    setCurrentMCQ(null);
  };

  useEffect(() => {
    startNewGame();
  }, []);

  const handleChange = (r, c, val) => {
    if (!initial.length) return;
    if (initial[r][c] !== 0 || status !== "playing") return;

    const lastChar = val.slice(-1);
    if (lastChar !== "" && !/^[1-9]$/.test(lastChar)) return;

    const newVal = lastChar === "" ? 0 : parseInt(lastChar);

    setHistory(prev => [...prev, grid.map(row => [...row])]);

    const newGrid = grid.map((row, rIdx) =>
      row.map((cell, cIdx) =>
        rIdx === r && cIdx === c ? newVal : cell
      )
    );

    const newErrors = errors.map(row => [...row]);

    if (newVal !== 0 && !isValid(newGrid, r, c, newVal)) {
      newErrors[r][c] = true;

      setMistakes(prev => {
        const updated = prev + 1;
        if (updated >= 3) {
          setStatus("mcq");
          setCurrentMCQ(MCQS[Math.floor(Math.random() * MCQS.length)]);
        }
        return updated;
      });

      setWarning("⚠️ Wrong Move! Check Sudoku Rules.");
      setTimeout(() => setWarning(""), 2000);
    } else {
      newErrors[r][c] = false;
      setWarning("");
    }

    setErrors(newErrors);
    setGrid(newGrid);

    if (
      newGrid.every(row => row.every(cell => cell !== 0)) &&
      newErrors.every(row => row.every(err => !err))
    ) {
      setStatus("won");
    }
  };

  const undoMove = () => {
    if (history.length === 0 || status !== "playing") return;

    const lastState = history[history.length - 1];
    setGrid(lastState);
    setHistory(prev => prev.slice(0, -1));
    setErrors(Array.from({ length: 9 }, () => Array(9).fill(false)));
  };

  const handleMCQAnswer = (index) => {
    if (index === currentMCQ.correct) {
      setMistakes(0);
      setStatus("playing");
    } else {
      setStatus("lost");
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center p-4 md:p-10 text-white select-none">
      <h2 className="text-3xl md:text-4xl font-bold mb-6 bg-gradient-to-r from-purple-400 to-pink-500 bg-clip-text text-transparent">
        Sudoku Challenge
      </h2>

      <div className="flex flex-col lg:flex-row gap-8 items-start justify-center w-full max-w-5xl">
        
        <div className="flex flex-col items-center">
          <p className="mb-2 text-lg font-semibold">
            Mistakes:{" "}
            <span className={mistakes >= 2 ? "text-red-500" : "text-purple-400"}>
              {mistakes}/3
            </span>
          </p>

          {warning && (
            <p className="text-red-500 font-bold mb-2 animate-bounce">
              {warning}
            </p>
          )}

          <div className="relative">
            <div className="grid grid-cols-9 border-2 border-purple-600 bg-slate-800 shadow-2xl">
              {grid.length > 0 &&
                grid.map((row, rIdx) =>
                  row.map((cell, cIdx) => (
                    <input
                      key={`${rIdx}-${cIdx}`}
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      value={cell === 0 ? "" : cell}
                      onChange={(e) =>
                        handleChange(rIdx, cIdx, e.target.value)
                      }
                      className={`w-10 h-10 md:w-14 md:h-14 text-center font-bold outline-none caret-transparent
                        border border-slate-700
                        ${(rIdx + 1) % 3 === 0 && rIdx !== 8 ? "border-b-4 border-b-purple-600" : ""}
                        ${(cIdx + 1) % 3 === 0 && cIdx !== 8 ? "border-r-4 border-r-purple-600" : ""}
                        ${initial[rIdx]?.[cIdx] !== 0 ? "bg-slate-800 text-purple-300" : "bg-slate-900 text-white"}
                        ${errors[rIdx]?.[cIdx] ? "bg-red-600/40 text-red-200" : "focus:bg-purple-500/20"}
                        transition-all`}
                    />
                  ))
                )}
            </div>

            {status !== "playing" && (
              <div className="absolute inset-0 flex items-center justify-center bg-slate-950/95 rounded-lg text-center p-6">
                {status === "won" && (
                  <div>
                    <h3 className="text-3xl font-bold text-green-400 mb-4">
                      CONGRATULATIONS!
                    </h3>
                    <button
                      onClick={() => startNewGame()}
                      className="bg-green-600 px-6 py-2 rounded-full font-bold"
                    >
                      Play Again
                    </button>
                  </div>
                )}

                {status === "lost" && (
                  <div>
                    <h3 className="text-3xl font-bold text-red-500 mb-4">
                      GAME OVER
                    </h3>
                    <button
                      onClick={() => startNewGame()}
                      className="bg-red-600 px-6 py-2 rounded-full font-bold"
                    >
                      Try Again
                    </button>
                  </div>
                )}

                {status === "mcq" && currentMCQ && (
                  <div className="w-full max-w-xs">
                    <h3 className="text-xl font-bold text-yellow-400 mb-4">
                      LIFELINE ACTIVATED!
                    </h3>
                    <p className="mb-4">{currentMCQ.q}</p>
                    <div className="flex flex-col gap-2">
                      {currentMCQ.a.map((opt, i) => (
                        <button
                          key={i}
                          onClick={() => handleMCQAnswer(i)}
                          className="bg-slate-700 hover:bg-purple-600 py-2 rounded transition"
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-4 w-40 pt-10">
          <button
            onClick={undoMove}
            disabled={history.length === 0}
            className="flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-700 py-3 rounded-xl font-bold"
          >
            <RotateCcw size={18} /> Undo
          </button>

          {["Basic", "Advanced", "Pro"].map((d) => (
            <button
              key={d}
              onClick={() => startNewGame(d)}
              className="bg-slate-900 border border-slate-700 hover:border-purple-500 hover:text-purple-400 py-2 rounded-xl font-bold text-sm transition"
            >
              {d}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Sudoku;