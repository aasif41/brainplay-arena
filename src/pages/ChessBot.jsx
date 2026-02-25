import React, { useState, useEffect, useCallback } from "react";
import { Chess } from "chess.js";

/**
 * PROJECT: BRAINPLAY ARENA - CHESS BOT
 * DEVELOPER: ASIF
 * VERSION: 4.0 (ULTRA EXPANDED - PROMOTION FIXED)
 * FIX: ADDED PROMOTION SELECTOR UI & LOGIC
 */

// Global constant for Piece Icons - Preserving original preference
const PIECES = {
  wP: '♙', wR: '♖', wN: '♘', wB: '♗', wQ: '♕', wK: '♔',
  bP: '♙', bR: '♜', bN: '♞', bB: '♝', bQ: '♛', bK: '♚'
};

const columns = ["a", "b", "c", "d", "e", "f", "g", "h"];
const rows = ["8", "7", "6", "5", "4", "3", "2", "1"];

// Extended Question Bank for Undo Protection
const QUESTIONS = [
  { q: "Which chess piece moves in an 'L' shape?", a: "Knight", options: ["Rook", "Knight", "Bishop", "Pawn"] },
  { q: "What is the capital of France?", a: "Paris", options: ["London", "Paris", "Berlin", "Madrid"] },
  { q: "What is 15 * 6?", a: "90", options: ["80", "85", "90", "95"] },
  { q: "Which planet is closest to the Sun?", a: "Mercury", options: ["Venus", "Mars", "Mercury", "Earth"] },
  { q: "How many squares are on a chessboard?", a: "64", options: ["32", "64", "48", "72"] }
];

const ChessBot = () => {
  // --- CORE SYSTEM STATES ---
  const [game, setGame] = useState(new Chess());
  const [board, setBoard] = useState([]);
  const [selected, setSelected] = useState(null);
  const [legalMoves, setLegalMoves] = useState([]);
  const [invalidSquare, setInvalidSquare] = useState(null);
  const [movesTable, setMovesTable] = useState([]); 
  const [historyStack, setHistoryStack] = useState([new Chess().fen()]);
  const [pendingPromotion, setPendingPromotion] = useState(null);

  // --- BOT & CONFIG STATES ---
  const [playerColor, setPlayerColor] = useState('w'); 
  const [botLevel, setBotLevel] = useState('Basic'); 
  const [gameStarted, setGameStarted] = useState(false);
  const [isBotThinking, setIsBotThinking] = useState(false);

  // --- MCQ & UNDO STATES ---
  const [showQuiz, setShowQuiz] = useState(false);
  const [currentQuiz, setCurrentQuiz] = useState(null);
  const [quizError, setQuizError] = useState("");
  const [blockedFromUndo, setBlockedFromUndo] = useState(false);

  /**
   * Verbose helper to synchronize engine board with UI matrix.
   */
  const syncBoardToState = (currentEngine) => {
    const matrix = currentEngine.board().map((row) =>
      row.map((cell) => cell ? cell.color + cell.type.toUpperCase() : null)
    );
    setBoard(matrix);
  };

  useEffect(() => { 
    syncBoardToState(game); 
  }, []);

  const getSquareName = (r, c) => columns[c] + (8 - r);

  // --- AI ENGINE LOGIC (MINIMAX) ---

  const evaluateBoard = (g) => {
    let totalEvaluation = 0;
    const weights = { p: 10, n: 30, b: 30, r: 50, q: 90, k: 900 };
    g.board().forEach(row => {
      row.forEach(cell => {
        if (cell) {
          const val = weights[cell.type];
          totalEvaluation += cell.color === 'w' ? val : -val;
        }
      });
    });
    return totalEvaluation;
  };

  const minimax = (g, depth, isMaximizing) => {
    if (depth === 0) return -evaluateBoard(g);
    const moves = g.moves();
    if (isMaximizing) {
      let bestEval = -9999;
      for (const m of moves) {
        g.move(m);
        bestEval = Math.max(bestEval, minimax(g, depth - 1, !isMaximizing));
        g.undo();
      }
      return bestEval;
    } else {
      let bestEval = 9999;
      for (const m of moves) {
        g.move(m);
        bestEval = Math.min(bestEval, minimax(g, depth - 1, !isMaximizing));
        g.undo();
      }
      return bestEval;
    }
  };

  const makeBotMove = useCallback(() => {
    if (game.isGameOver()) return;
    setIsBotThinking(true);

    setTimeout(() => {
      const allMoves = game.moves();
      let moveChoice;

      if (botLevel === 'Basic') {
        moveChoice = allMoves[Math.floor(Math.random() * allMoves.length)];
      } else if (botLevel === 'Advanced') {
        moveChoice = allMoves.sort(() => Math.random() - 0.5)[0];
      } else {
        let bestValue = -9999;
        let bestMove = null;
        for (const m of allMoves) {
          game.move(m);
          const val = minimax(game, 2, false);
          game.undo();
          if (val > bestValue) {
            bestValue = val;
            bestMove = m;
          }
        }
        moveChoice = bestMove || allMoves[0];
      }

      const executed = game.move(moveChoice);
      const nextG = new Chess(game.fen());
      setGame(nextG);
      syncBoardToState(nextG);
      
      updateMovesTableManual(executed.san, playerColor === 'w' ? 'b' : 'w');
      
      setHistoryStack(prev => [...prev, nextG.fen()]);
      setIsBotThinking(false);
      setBlockedFromUndo(false);
    }, 800);
  }, [game, botLevel, playerColor]);

  useEffect(() => {
    if (gameStarted && game.turn() !== playerColor && !game.isGameOver()) {
      makeBotMove();
    }
  }, [game, gameStarted, playerColor, makeBotMove]);

  // --- UI & MOVEMENT LOGIC ---

  const updateMovesTableManual = (san, side) => {
    if (side === 'w') {
      setMovesTable(prev => [...prev, { round: prev.length + 1, white: san, black: null }]);
    } else {
      setMovesTable(prev => {
        const last = [...prev];
        if (last.length > 0) {
          last[last.length - 1] = { ...last[last.length - 1], black: san };
        }
        return last;
      });
    }
  };

  const finalizePlayerMove = (from, to, promo = "q") => {
    const tempG = new Chess(game.fen());
    try {
      const m = tempG.move({ from, to, promotion: promo });
      if (m) {
        setGame(tempG);
        syncBoardToState(tempG);
        updateMovesTableManual(m.san, playerColor);
        setHistoryStack(prev => [...prev, tempG.fen()]);
        setSelected(null);
        setLegalMoves([]);
        setBlockedFromUndo(false);
        setPendingPromotion(null); // Clear promotion state after success
      }
    } catch (e) {
      setInvalidSquare(to);
      setTimeout(() => setInvalidSquare(null), 500);
    }
  };

  const handleSquareClick = (r, c) => {
    if (!gameStarted || isBotThinking || game.isGameOver() || showQuiz || pendingPromotion) return;
    const sq = getSquareName(r, c);

    if (selected) {
      if (sq === selected.name) {
        setSelected(null);
        setLegalMoves([]);
      } else {
        const moves = game.moves({ square: selected.name, verbose: true });
        const target = moves.find(m => m.to === sq);
        if (target) {
          // Pawn promotion flag check
          if (target.flags.includes('p')) {
            setPendingPromotion({ from: selected.name, to: sq });
          } else {
            finalizePlayerMove(selected.name, sq);
          }
        } else {
          setInvalidSquare(sq);
          setTimeout(() => setInvalidSquare(null), 500);
        }
      }
    } else {
      const p = game.get(sq);
      if (p && p.color === playerColor) {
        setSelected({ r, c, name: sq });
        setLegalMoves(game.moves({ square: sq, verbose: true }).map(m => m.to));
      }
    }
  };

  // --- MCQ UNDO LOGIC ---

  const triggerUndoChallenge = () => {
    if (historyStack.length <= 2 || blockedFromUndo) {
      if (blockedFromUndo) {
        setQuizError("Undo Permanently Locked! Wrong answer provided.");
        setShowQuiz(true);
      }
      return;
    }
    const random = QUESTIONS[Math.floor(Math.random() * QUESTIONS.length)];
    setCurrentQuiz(random);
    setQuizError("");
    setShowQuiz(true);
  };

  const verifyQuiz = (choice) => {
    if (choice === currentQuiz.a) {
      const stack = [...historyStack];
      stack.splice(-2);
      const lastFen = stack[stack.length - 1];
      const reverted = new Chess(lastFen);
      
      setGame(reverted);
      syncBoardToState(reverted);
      setHistoryStack(stack);
      setMovesTable(prev => prev.slice(0, -1));
      setShowQuiz(false);
    } else {
      setBlockedFromUndo(true);
      setQuizError("Incorrect! Move Locked.");
    }
  };

  const resetGame = () => {
    const fresh = new Chess();
    setGame(fresh);
    syncBoardToState(fresh);
    setMovesTable([]);
    setHistoryStack([fresh.fen()]);
    setGameStarted(false);
    setShowQuiz(false);
    setPendingPromotion(null);
  };

  return (
    <div className="min-h-screen bg-[#020617] text-white flex flex-col items-center p-4 relative font-sans select-none overflow-x-hidden">
      <style>{`
        .flip-board { transform: rotate(180deg); }
        .un-flip { transform: ${playerColor === 'b' ? 'rotate(180deg)' : 'none'}; }
        .flip-piece { transform: rotate(180deg); }
        .king-alert { animation: pulseDanger 0.8s infinite; }
        @keyframes pulseDanger { 0%, 100% { background: #7f1d1d; } 50% { background: #ef4444; } }
        .cyber-glass { background: rgba(15, 23, 42, 0.98); backdrop-filter: blur(12px); border: 2px solid #a855f7; }
        .white-piece { filter: drop-shadow(0 0 1px black) drop-shadow(0 0 2px black); }
        .coord-label { font-size: 10px; font-weight: 900; color: #6366f1; }
        .moves-scroller::-webkit-scrollbar { width: 4px; }
        .moves-scroller::-webkit-scrollbar-thumb { background: #312e81; border-radius: 10px; }
        .promotion-overlay { background: rgba(0,0,0,0.7); backdrop-blur: 4px; }
      `}</style>

      <h1 className="text-4xl font-black mb-6 text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-indigo-500 italic uppercase tracking-widest">
        BrainBot Arena
      </h1>

      {!gameStarted ? (
        <div className="cyber-glass p-10 rounded-3xl text-center max-w-md shadow-2xl border-purple-500/50">
          <h2 className="text-2xl font-bold mb-6 text-indigo-300 uppercase italic">Deploy Engine</h2>
          <div className="mb-6">
            <p className="text-[10px] font-black uppercase text-slate-500 mb-3 tracking-widest">Select Legion</p>
            <div className="flex gap-4 justify-center">
              <button onClick={() => setPlayerColor('w')} className={`px-8 py-2 rounded-xl font-bold border-2 transition-all ${playerColor === 'w' ? 'border-purple-500 bg-purple-500/20' : 'border-slate-700'}`}>WHITE</button>
              <button onClick={() => setPlayerColor('b')} className={`px-8 py-2 rounded-xl font-bold border-2 transition-all ${playerColor === 'b' ? 'border-purple-500 bg-purple-500/20' : 'border-slate-700'}`}>BLACK</button>
            </div>
          </div>
          <div className="mb-8">
            <p className="text-[10px] font-black uppercase text-slate-500 mb-3 tracking-widest">Logic Complexity</p>
            <div className="grid grid-cols-3 gap-2">
              {['Basic', 'Advanced', 'Pro'].map(lvl => (
                <button key={lvl} onClick={() => setBotLevel(lvl)} className={`py-2 rounded-lg text-xs font-bold border transition-all ${botLevel === lvl ? 'bg-indigo-600 border-indigo-400' : 'bg-slate-800 border-slate-700'}`}>{lvl}</button>
              ))}
            </div>
          </div>
          <button onClick={() => setGameStarted(true)} className="w-full py-4 bg-gradient-to-r from-purple-600 to-indigo-600 rounded-2xl font-black text-lg shadow-lg active:scale-95 transition-all">INITIALIZE MATCH</button>
        </div>
      ) : (
        <div className="flex flex-col lg:flex-row gap-10 items-start w-full max-w-6xl justify-center">
          
          <div className="relative">
            <div className={`relative p-6 bg-slate-900 rounded-2xl shadow-2xl z-0 ${playerColor === 'b' ? 'flip-board' : ''}`}>
              <div className="absolute left-1 top-6 bottom-6 flex flex-col justify-around coord-label">
                {rows.map(n => <span key={n} className={playerColor === 'b' ? 'flip-piece' : ''}>{n}</span>)}
              </div>

              <div className="grid grid-cols-8 border-2 border-indigo-900 overflow-hidden bg-slate-800">
                {board.map((rowArr, rIdx) => rowArr.map((cell, cIdx) => {
                  const sq = getSquareName(rIdx, cIdx);
                  const isLightSq = (rIdx + cIdx) % 2 === 0;
                  const isKingCheck = game.inCheck() && cell && cell[1] === "K" && cell[0] === game.turn();
                  return (
                    <div key={sq} onClick={() => handleSquareClick(rIdx, cIdx)}
                      className={`w-12 h-12 sm:w-14 sm:h-14 relative flex items-center justify-center text-4xl cursor-pointer
                      ${isLightSq ? "bg-[#1e293b]" : "bg-[#334155]"} ${selected?.name === sq ? "bg-purple-500/30 ring-2 ring-purple-400 z-10" : ""}
                      ${invalidSquare === sq ? "bg-red-500/60" : ""} ${isKingCheck ? "king-alert z-10" : ""} transition-all duration-200`}>
                      {cell && <span className={`z-20 select-none ${cell[0] === 'w' ? 'text-white white-piece' : 'text-black'} ${playerColor === 'b' ? 'flip-piece' : ''}`}>{PIECES[cell]}</span>}
                      {legalMoves.includes(sq) && <div className="absolute z-30 w-3 h-3 bg-purple-500 rounded-full opacity-60"></div>}
                    </div>
                  );
                }))}
              </div>
              <div className="absolute bottom-1 left-6 right-6 flex justify-around coord-label">
                {columns.map(l => <span key={l} className={playerColor === 'b' ? 'flip-piece' : ''}>{l}</span>)}
              </div>

              {/* OVERLAYS */}
              {pendingPromotion && (
                <div className="absolute inset-0 z-[150] promotion-overlay flex items-center justify-center rounded-xl p-4">
                  <div className="bg-slate-900 border-2 border-purple-500 p-6 rounded-2xl shadow-2xl un-flip">
                    <h3 className="text-purple-400 font-black text-center mb-4 uppercase text-xs tracking-widest">Select Promotion</h3>
                    <div className="flex gap-4">
                      {['q', 'r', 'b', 'n'].map(type => (
                        <button key={type} onClick={() => finalizePlayerMove(pendingPromotion.from, pendingPromotion.to, type)}
                          className="w-14 h-14 bg-white text-black text-3xl flex items-center justify-center rounded-xl hover:bg-purple-600 hover:text-white transition-all transform hover:scale-110 shadow-lg border-2 border-purple-500/20">
                          {PIECES[(game.turn() === 'w' ? 'w' : 'b') + type.toUpperCase()]}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {game.isGameOver() && (
                <div className="absolute inset-0 z-[130] flex items-center justify-center p-2">
                  <div className="cyber-glass un-flip w-full h-full rounded-xl flex flex-col items-center justify-center text-center p-6 border-red-500/40">
                    <h2 className="text-4xl font-black text-red-500 mb-4 italic uppercase">TERMINATED</h2>
                    <p className="text-xl font-bold text-indigo-300 mb-8 uppercase tracking-widest border-b border-indigo-500/20 pb-2">{game.isCheckmate() ? (game.turn() === playerColor ? "Bot Victory" : "User Victory") : "Stalemate"}</p>
                    <button onClick={resetGame} className="px-10 py-3 bg-indigo-600 text-white font-black rounded-full shadow-lg active:scale-95 transition-all uppercase tracking-widest text-xs">New Arena</button>
                  </div>
                </div>
              )}

              {showQuiz && (
                <div className="absolute inset-0 z-[140] flex items-center justify-center p-2">
                  <div className="cyber-glass un-flip w-full h-full rounded-xl flex flex-col items-center justify-center text-center p-4">
                    {quizError ? (
                      <div className="flex flex-col items-center">
                        <h2 className="text-2xl font-black text-red-500 mb-6 uppercase tracking-tight italic">{quizError}</h2>
                        <button onClick={() => setShowQuiz(false)} className="px-10 py-2 bg-slate-700 hover:bg-slate-600 rounded-full font-bold uppercase text-xs transition-all">Close</button>
                      </div>
                    ) : (
                      <div className="w-full">
                        <h2 className="text-xl font-black text-purple-400 mb-2 uppercase italic tracking-widest">Verify Undo</h2>
                        <p className="text-[10px] text-slate-400 mb-6 italic">Correct answer required to revert.</p>
                        <p className="text-lg font-bold mb-8 text-white px-2 tracking-tight leading-relaxed">{currentQuiz.q}</p>
                        <div className="grid grid-cols-2 gap-3 w-full px-4">
                          {currentQuiz.options.map(o => (
                            <button key={o} onClick={() => verifyQuiz(o)} className="py-3 bg-indigo-900/40 hover:bg-purple-600 border border-purple-500/30 rounded-xl text-xs font-bold transition-all active:scale-95">{o}</button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* SIDEBAR LOG PANEL */}
          <div className="w-full lg:w-80 flex flex-col gap-5">
            <div className={`p-5 rounded-2xl text-center shadow-lg border-2 font-black transition-all ${isBotThinking ? 'bg-red-900/20 border-red-500/50 text-red-400' : 'bg-slate-800 text-indigo-200 border-indigo-900/50'}`}>
              {isBotThinking ? "BOT IS ANALYZING..." : (game.turn() === playerColor ? "YOUR TURN" : "ENGINE'S TURN")}
            </div>

            <div className="bg-[#111827] rounded-xl overflow-hidden border border-white/5 shadow-inner flex flex-col h-[380px]">
              <div className="bg-[#1f2937] py-3 px-4 flex justify-between items-center text-[10px] font-bold text-slate-400 uppercase tracking-widest border-b border-white/10">
                <div className="w-8 text-center opacity-50">#</div>
                <div className="flex-1 text-center border-x border-white/5">WHITE (W)</div>
                <div className="flex-1 text-center">BLACK (B)</div>
              </div>
              <div className="flex-1 overflow-y-auto moves-scroller">
                {movesTable.map((m, i) => (
                  <div key={i} className="flex items-center text-[12px] font-mono border-b border-white/5 hover:bg-white/5 transition-colors">
                    <div className="w-8 py-3 bg-[#1f2937]/30 text-slate-500 font-bold border-r border-white/5 text-center">{m.round}</div>
                    <div className="flex-1 py-3 text-center text-white font-bold border-r border-white/5">{m.white}</div>
                    <div className="flex-1 py-3 text-center text-indigo-400 font-bold">{m.black || <span className="opacity-20 italic">...</span>}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid gap-3">
              <button onClick={triggerUndoChallenge} disabled={isBotThinking || game.isGameOver()} className={`py-4 rounded-xl font-black transition-all shadow-md text-sm border ${isBotThinking ? 'bg-slate-900 text-slate-700 border-slate-800 cursor-not-allowed' : 'bg-indigo-900/20 text-indigo-400 border-indigo-500/30 hover:bg-indigo-900/40 active:scale-95'}`}>UNDO ACTION</button>
              <button onClick={resetGame} className="py-4 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl font-black shadow-md border border-slate-700 transition-all active:scale-95 uppercase tracking-widest text-[10px]">RESET ARENA</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChessBot;