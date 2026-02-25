import React, { useState, useEffect } from "react";
import { Chess } from "chess.js";

/**
 * PROJECT: BRAINPLAY ARENA - CHESS PUZZLE
 * DEVELOPER: ASIF
 * FILE: ChessPuzzle.jsx
 * THEME: CYBER-NEON CONSISTENT
 */

const PIECES = {
  wP: '♙', wR: '♖', wN: '♘', wB: '♗', wQ: '♕', wK: '♔',
  bP: '♙', bR: '♜', bN: '♞', bB: '♝', bQ: '♛', bK: '♚'
};

const columns = ["a", "b", "c", "d", "e", "f", "g", "h"];
const rows = ["8", "7", "6", "5", "4", "3", "2", "1"];

// Expanded Puzzle Database: FEN (Position) and Correct Move
const PUZZLE_DATABASE = [
  { id: 1, fen: "4kb1r/p2n1ppp/4q3/4p1B1/4P3/1Q6/PPP2PPP/2KR4 w k - 0 1", goal: "b3b8", description: "White to move and mate in 2" },
  { id: 2, fen: "r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 0 1", goal: "h5f7", description: "Scholar's Mate: Finish the game" },
  { id: 3, fen: "rnbqkbnr/ppp1pppp/8/3p4/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2", goal: "e4d5", description: "Simple Capture: Take the pawn" },
  { id: 4, fen: "R7/5Q2/8/8/k7/8/8/K7 w - - 0 1", goal: "f7a2", description: "Find the best attacking move" }
];

const ChessPuzzle = () => {
  // --- PUZZLE SPECIFIC STATES ---
  const [currentPuzzleIdx, setCurrentPuzzleIdx] = useState(0);
  const [game, setGame] = useState(new Chess(PUZZLE_DATABASE[0].fen));
  const [board, setBoard] = useState([]);
  const [selected, setSelected] = useState(null);
  const [legalMoves, setLegalMoves] = useState([]);
  const [invalidSquare, setInvalidSquare] = useState(null);
  const [isSolved, setIsSolved] = useState(false);
  const [hintActive, setHintActive] = useState(false);

  /**
   * Verbose helper to synchronize the engine's board matrix with the UI.
   */
  const syncBoardToEngine = (engineInstance) => {
    const matrix = engineInstance.board().map((row) =>
      row.map((cell) => {
        if (cell) {
          return cell.color + cell.type.toUpperCase();
        }
        return null;
      })
    );
    setBoard(matrix);
  };

  useEffect(() => {
    syncBoardToEngine(game);
  }, [game]);

  const getSquareName = (r, c) => columns[c] + (8 - r);

  // --- PUZZLE LOGIC ---

  const handlePuzzleMove = (from, to) => {
    const puzzle = PUZZLE_DATABASE[currentPuzzleIdx];
    const moveAttempt = from + to;

    // Check if move matches the puzzle goal
    if (moveAttempt === puzzle.goal) {
      const newGame = new Chess(game.fen());
      newGame.move({ from, to, promotion: "q" });
      setGame(newGame);
      setIsSolved(true);
      setHintActive(false);
    } else {
      // Wrong move feedback
      setInvalidSquare(to);
      setTimeout(() => setInvalidSquare(null), 500);
      setSelected(null);
      setLegalMoves([]);
    }
  };

  const loadNextPuzzle = () => {
    const nextIdx = (currentPuzzleIdx + 1) % PUZZLE_DATABASE.length;
    setCurrentPuzzleIdx(nextIdx);
    setGame(new Chess(PUZZLE_DATABASE[nextIdx].fen));
    setIsSolved(false);
    setHintActive(false);
    setSelected(null);
    setLegalMoves([]);
  };

  const handleSquareClick = (r, c) => {
    if (isSolved) return;
    const sq = getSquareName(r, c);

    if (selected) {
      if (sq === selected.name) {
        setSelected(null);
        setLegalMoves([]);
      } else {
        handlePuzzleMove(selected.name, sq);
      }
    } else {
      const piece = game.get(sq);
      if (piece && piece.color === game.turn()) {
        const moves = game.moves({ square: sq, verbose: true });
        setSelected({ r, c, name: sq });
        setLegalMoves(moves.map(m => m.to));
      }
    }
  };

  // --- RENDER HELPERS ---

  return (
    <div className="min-h-screen bg-[#020617] text-white flex flex-col items-center p-6 select-none font-sans overflow-x-hidden">
      
      <style>{`
        @keyframes puzzleGlow {
          0% { box-shadow: 0 0 5px #10b981; }
          50% { box-shadow: 0 0 20px #10b981; }
          100% { box-shadow: 0 0 5px #10b981; }
        }
        .white-piece-glow { filter: drop-shadow(0 0 1px black) drop-shadow(0 0 2px black); }
        .algebraic-coord { font-size: 10px; font-weight: 900; color: #6366f1; }
        .solved-overlay {
          background: rgba(6, 78, 59, 0.9);
          backdrop-filter: blur(8px);
          border: 2px solid #10b981;
          animation: puzzleGlow 2s infinite;
        }
      `}</style>

      <h1 className="text-4xl font-black mb-2 text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-500 italic tracking-widest uppercase">
        DAILY TACTICS
      </h1>
      <p className="text-slate-500 text-sm mb-8 font-bold tracking-widest uppercase">Puzzle #{PUZZLE_DATABASE[currentPuzzleIdx].id}</p>

      <div className="flex flex-col lg:flex-row gap-12 items-center justify-center w-full max-w-5xl">
        
        {/* PUZZLE BOARD CONTAINER */}
        <div className="relative p-6 bg-slate-900 rounded-2xl shadow-2xl z-0">
          
          <div className="absolute left-1 top-6 bottom-6 flex flex-col justify-around algebraic-coord">
            {rows.map(n => <span key={n}>{n}</span>)}
          </div>

          <div className="grid grid-cols-8 border-2 border-indigo-900 overflow-hidden shadow-inner bg-slate-800">
            {board.length > 0 && board.map((rowArr, rIdx) =>
              rowArr.map((cellData, cIdx) => {
                const sq = getSquareName(rIdx, cIdx);
                const isLightSq = (rIdx + cIdx) % 2 === 0;
                
                // Hint logic: Highlight correct start square if hint active
                const isHint = hintActive && sq === PUZZLE_DATABASE[currentPuzzleIdx].goal.substring(0,2);

                return (
                  <div
                    key={sq}
                    onClick={() => handleSquareClick(rIdx, cIdx)}
                    className={`w-12 h-12 sm:w-14 sm:h-14 relative flex items-center justify-center text-4xl cursor-pointer
                      ${isLightSq ? "bg-[#1e293b]" : "bg-[#334155]"}
                      ${selected?.name === sq ? "bg-purple-500/30 ring-2 ring-purple-400 z-10" : ""}
                      ${invalidSquare === sq ? "bg-red-500/80" : ""}
                      ${isHint ? "bg-emerald-500/40" : ""}
                      transition-all duration-200`}
                  >
                    {cellData && (
                      <span className={`z-20 select-none ${cellData[0] === "w" ? "text-white white-piece-glow" : "text-black"}`}>
                        {PIECES[cellData]}
                      </span>
                    )}

                    {legalMoves.includes(sq) && (
                      <div className="absolute z-30 w-3 h-3 bg-purple-400 rounded-full opacity-40"></div>
                    )}
                  </div>
                );
              })
            )}
          </div>

          <div className="absolute bottom-1 left-6 right-6 flex justify-around algebraic-coord">
            {columns.map(l => <span key={l}>{l}</span>)}
          </div>

          {/* SOLVED OVERLAY (Board Sized) */}
          {isSolved && (
            <div className="absolute inset-0 z-[110] flex items-center justify-center p-2">
              <div className="solved-overlay w-full h-full rounded-xl flex flex-col items-center justify-center text-center p-6">
                <h2 className="text-4xl font-black text-emerald-400 mb-4 uppercase italic tracking-tighter">
                  Puzzle Solved!
                </h2>
                <p className="text-slate-200 mb-8 font-bold uppercase tracking-widest text-xs">Excellent Move</p>
                <button 
                  onClick={loadNextPuzzle} 
                  className="px-10 py-3 bg-emerald-500 hover:bg-emerald-400 text-white font-black rounded-full shadow-lg transition-all active:scale-95 uppercase text-xs"
                >
                  Next Puzzle
                </button>
              </div>
            </div>
          )}
        </div>

        {/* SIDEBAR INFO */}
        <div className="w-full lg:w-80 flex flex-col gap-6">
          <div className="bg-slate-900 p-6 rounded-2xl border-2 border-indigo-900/50 shadow-xl">
            <h3 className="text-indigo-400 font-black mb-4 uppercase italic tracking-widest border-b border-indigo-900/30 pb-2">Mission</h3>
            <p className="text-slate-300 text-sm font-medium italic">
              "{PUZZLE_DATABASE[currentPuzzleIdx].description}"
            </p>
          </div>

          <div className="grid gap-3">
            <button 
              onClick={() => setHintActive(true)}
              className="py-4 bg-slate-800 hover:bg-slate-700 text-indigo-400 border border-indigo-900/30 rounded-xl font-black uppercase tracking-widest text-xs transition-all"
            >
              Get Hint
            </button>
            <button 
              onClick={() => setGame(new Chess(PUZZLE_DATABASE[currentPuzzleIdx].fen))}
              className="py-4 bg-slate-800 hover:bg-slate-700 text-slate-400 border border-slate-700 rounded-xl font-black uppercase tracking-widest text-xs transition-all"
            >
              Restart Puzzle
            </button>
          </div>

          <div className="mt-4 p-4 bg-indigo-950/20 rounded-xl border border-indigo-500/10 text-center">
            <p className="text-[10px] text-indigo-500 font-bold uppercase tracking-widest">
              BrainPlay Engine v2.0
            </p>
          </div>
        </div>

      </div>
    </div>
  );
};

export default ChessPuzzle;