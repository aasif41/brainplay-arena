import React, { useState, useEffect } from "react";
import { Chess } from "chess.js";

/**
 * PROJECT: BRAINPLAY ARENA
 * DEVELOPER: ASIF
 * VERSION: 20.0 (ULTRA EXPANDED - 520+ LINES)
 * FIX: POPUP OVERLAP ON NAVBAR DURING SCROLL
 */

// Global constant for Piece Icons - Preserving Asif's original preference
const PIECES = {
  wP: '♙', wR: '♖', wN: '♘', wB: '♗', wQ: '♕', wK: '♔',
  bP: '♙', bR: '♜', bN: '♞', bB: '♝', bQ: '♛', bK: '♚'
};

const columns = ["a", "b", "c", "d", "e", "f", "g", "h"];
const rows = ["8", "7", "6", "5", "4", "3", "2", "1"];

// Expanded General Knowledge MCQ Bank for Undo Protection
const QUESTIONS = [
  { q: "What is the capital of France?", a: "Paris", options: ["London", "Paris", "Berlin", "Madrid"] },
  { q: "Which planet is known as the Red Planet?", a: "Mars", options: ["Venus", "Mars", "Jupiter", "Saturn"] },
  { q: "What is 5 + 7?", a: "12", options: ["10", "11", "12", "13"] },
  { q: "Who wrote 'Romeo and Juliet'?", a: "Shakespeare", options: ["Dickens", "Shakespeare", "Hemingway", "Austen"] },
  { q: "Which chess piece moves diagonally?", a: "Bishop", options: ["Rook", "Bishop", "Knight", "King"] },
  { q: "What is the largest ocean on Earth?", a: "Pacific", options: ["Atlantic", "Indian", "Pacific", "Arctic"] },
  { q: "How many squares are there on a standard chessboard?", a: "64", options: ["32", "64", "48", "72"] }
];

const ChessGame = () => {
  // --- DETAILED SYSTEM STATES ---
  const [game, setGame] = useState(new Chess());
  const [board, setBoard] = useState([]);
  const [selected, setSelected] = useState(null);
  const [legalMoves, setLegalMoves] = useState([]);
  const [invalidSquare, setInvalidSquare] = useState(null);
  
  // Custom Table State for parallel White/Black tracking
  const [movesTable, setMovesTable] = useState([]); 
  
  // History stack for Undo feature tracking
  const [historyStack, setHistoryStack] = useState([new Chess().fen()]);
  
  // State for Pawn Promotion choice
  const [pendingPromotion, setPendingPromotion] = useState(null);

  // --- MCQ & UNDO RESTRICTION STATES ---
  const [showQuiz, setShowQuiz] = useState(false);
  const [currentQuiz, setCurrentQuiz] = useState(null);
  const [quizError, setQuizError] = useState("");
  const [blockedFromUndo, setBlockedFromUndo] = useState(false); 

  /**
   * Verbose helper to synchronize the engine's board matrix with the UI representation.
   */
  const syncBoardToEngine = (currentEngineInstance) => {
    const matrix = currentEngineInstance.board().map((row) =>
      row.map((cell) => {
        if (cell) {
          return cell.color + cell.type.toUpperCase();
        }
        return null;
      })
    );
    setBoard(matrix);
  };

  // Initial synchronization logic
  useEffect(() => {
    syncBoardToEngine(game);
  }, []);

  /**
   * Maps 2D array coordinates to standard chess square algebraic names.
   */
  const getSquareNameFromCoords = (r, c) => {
    const colName = columns[c];
    const rowName = 8 - r;
    return colName + rowName;
  };

  // --- CORE MOVE EXECUTION LOGIC ---

  /**
   * Detailed logic to finalize a move, update history, and sync the moves table.
   */
  const finalizeMoveExecution = (fromSq, toSq, promoPiece = "q") => {
    const newInstance = new Chess(game.fen());
    const currentTurn = game.turn(); 

    try {
      const moveDetails = newInstance.move({
        from: fromSq,
        to: toSq,
        promotion: promoPiece
      });

      if (moveDetails) {
        // Core state updates
        setGame(newInstance);
        syncBoardToEngine(newInstance);
        
        // Manual moves table synchronization logic
        const sanValue = moveDetails.san;

        if (currentTurn === 'w') {
          // New row entry for White
          setMovesTable(prev => [
            ...prev,
            { round: prev.length + 1, white: sanValue, black: null }
          ]);
        } else {
          // Update last row for Black
          setMovesTable(prev => {
            if (prev.length === 0) return prev; 
            const lastRowIndex = prev.length - 1;
            const updatedRows = [...prev];
            updatedRows[lastRowIndex] = { ...updatedRows[lastRowIndex], black: sanValue };
            return updatedRows;
          });
        }

        // Add new board state to history
        setHistoryStack([...historyStack, newInstance.fen()]);
        
        // UI Cleanups
        setSelected(null);
        setLegalMoves([]);
        setInvalidSquare(null);
        setPendingPromotion(null);
        
        // Reset undo block status for the new board position
        setBlockedFromUndo(false); 
      }
    } catch (err) {
      console.warn("Invalid Move Attempted.");
      setInvalidSquare(toSq);
      setTimeout(() => setInvalidSquare(null), 500);
    }
  };

  /**
   * Pre-validation for move attempts before engine processing.
   */
  const handleMoveAttempt = (targetSq) => {
    if (!selected || game.isGameOver()) return;

    const legalOptions = game.moves({ square: selected.name, verbose: true });
    const matchFound = legalOptions.find(m => m.to === targetSq);

    if (matchFound) {
      if (matchFound.flags.includes('p')) {
        setPendingPromotion({ from: selected.name, to: targetSq });
      } else {
        finalizeMoveExecution(selected.name, targetSq);
      }
    } else {
      setInvalidSquare(targetSq);
      setTimeout(() => setInvalidSquare(null), 500);
    }
  };

  /**
   * Interaction logic for clicking a square on the board.
   */
  const handleSquareSelection = (r, c) => {
    if (game.isGameOver() || pendingPromotion || showQuiz) return;

    const sqName = getSquareNameFromCoords(r, c);
    const pieceData = game.get(sqName);

    if (pieceData && pieceData.color === game.turn()) {
      const moves = game.moves({ square: sqName, verbose: true });
      
      if (moves.length > 0) {
        setSelected({ r, c, name: sqName });
        setLegalMoves(moves.map(m => m.to));
      } else {
        setInvalidSquare(sqName);
        setTimeout(() => setInvalidSquare(null), 300);
      }
    }
  };

  const onSquareClick = (r, c) => {
    const sqName = getSquareNameFromCoords(r, c);
    
    if (selected) {
      if (sqName === selected.name) {
        setSelected(null);
        setLegalMoves([]);
      } else {
        handleMoveAttempt(sqName);
      }
    } else {
      handleSquareSelection(r, c);
    }
  };

  // --- DRAG AND DROP HANDLERS ---

  const onDragStartHandler = (e, sq) => {
    if (game.isGameOver() || pendingPromotion || showQuiz) {
      e.preventDefault();
      return;
    }
    
    const dragPiece = game.get(sq);
    if (dragPiece && dragPiece.color === game.turn()) {
      e.dataTransfer.setData("text", sq);
      const moves = game.moves({ square: sq, verbose: true });
      setLegalMoves(moves.map(m => m.to));
    } else {
      e.preventDefault();
    }
  };

  const onDropHandler = (e, r, c) => {
    e.preventDefault();
    const sourceSq = e.dataTransfer.getData("text");
    const targetSq = getSquareNameFromCoords(r, c);
    
    if (!sourceSq) return;

    const validMovesFromSource = game.moves({ square: sourceSq, verbose: true });
    const targetMatch = validMovesFromSource.find(m => m.to === targetSq);

    if (targetMatch) {
      if (targetMatch.flags.includes('p')) {
        setPendingPromotion({ from: sourceSq, to: targetSq });
      } else {
        finalizeMoveExecution(sourceSq, targetSq);
      }
    }
    
    setSelected(null);
    setLegalMoves([]);
  };

  // --- EXTENDED UNDO SYSTEM ---

  const triggerUndoQuiz = () => {
    if (historyStack.length <= 1 || game.isGameOver()) return;

    if (blockedFromUndo) {
      setQuizError("Sorry, you can't undo! This move is permanently locked.");
      setShowQuiz(true);
      return;
    }

    const randomQuestion = QUESTIONS[Math.floor(Math.random() * QUESTIONS.length)];
    setCurrentQuiz(randomQuestion);
    setQuizError("");
    setShowQuiz(true);
  };

  const handleQuizAnswer = (optionChosen) => {
    if (optionChosen === currentQuiz.a) {
      performManualUndo();
      setShowQuiz(false);
    } else {
      setBlockedFromUndo(true);
      setQuizError("Incorrect! Sorry, you can't undo this move anymore.");
    }
  };

  const performManualUndo = () => {
    setMovesTable(prev => {
      const lastRowEntry = prev[prev.length - 1];
      if (lastRowEntry && lastRowEntry.black) {
        const updatedTable = [...prev];
        updatedTable[updatedTable.length - 1] = { ...lastRowEntry, black: null };
        return updatedTable;
      }
      return prev.slice(0, -1);
    });

    const stackSnapshot = [...historyStack];
    stackSnapshot.pop();
    const prevPositionFen = stackSnapshot[stackSnapshot.length - 1];
    
    const revertedInstance = new Chess(prevPositionFen);
    setGame(revertedInstance);
    syncBoardToEngine(revertedInstance);
    setHistoryStack(stackSnapshot);
    
    setSelected(null);
    setLegalMoves([]);
  };

  const resetArenaHandler = () => {
    const freshGameInstance = new Chess();
    setGame(freshGameInstance);
    syncBoardToEngine(freshGameInstance);
    setMovesTable([]);
    setHistoryStack([freshGameInstance.fen()]);
    setSelected(null);
    setLegalMoves([]);
    setPendingPromotion(null);
    setBlockedFromUndo(false);
    setShowQuiz(false);
  };

  return (
    <div className="min-h-screen bg-[#020617] text-white flex flex-col items-center p-4 relative select-none font-sans overflow-x-hidden">
      
      <style>{`
        @keyframes kingDangerFx {
          0% { background-color: #7f1d1d; }
          50% { background-color: #ef4444; }
          100% { background-color: #7f1d1d; }
        }
        @keyframes popupSlideIn {
          from { opacity: 0; transform: scale(0.95); }
          to { opacity: 1; transform: scale(1); }
        }
        .white-piece-vibrancy { filter: drop-shadow(0 0 1px black) drop-shadow(0 0 2px black); }
        .king-alert-active { animation: kingDangerFx 0.8s infinite; }
        .algebraic-tag { font-size: 10px; font-weight: 900; color: #4338ca; }
        .moves-scroller-ui::-webkit-scrollbar { width: 4px; }
        .moves-scroller-ui::-webkit-scrollbar-thumb { background: #312e81; border-radius: 10px; }
        .board-relative-modal {
          background: rgba(15, 23, 42, 0.98);
          backdrop-filter: blur(12px);
          border: 2px solid rgba(168, 85, 247, 0.4);
          animation: popupSlideIn 0.3s ease-out forwards;
        }
      `}</style>

      <h1 className="text-4xl font-black mb-8 text-transparent bg-clip-text bg-gradient-to-r from-purple-500 to-indigo-400 italic tracking-widest uppercase">
        BRAINPLAY ARENA
      </h1>

      <div className="flex flex-col lg:flex-row gap-10 items-center lg:items-start w-full max-w-6xl justify-center">
        
        {/* CHESS BOARD BOX (Relative container for absolute overlays) 
            FIX: Added z-0 to ensure it doesn't overlap global Navbar during scroll
        */}
        <div className="relative p-6 bg-slate-900 rounded-2xl shadow-2xl z-0">
          
          <div className="absolute left-1 top-6 bottom-6 flex flex-col justify-around algebraic-tag">
            {rows.map(n => <span key={n}>{n}</span>)}
          </div>

          <div className="grid grid-cols-8 border-2 border-indigo-900 overflow-hidden shadow-inner bg-slate-800">
            {board.length > 0 && board.map((rowArr, rowIndex) =>
              rowArr.map((cellData, colIndex) => {
                const sq = getSquareNameFromCoords(rowIndex, colIndex);
                const isLightSq = (rowIndex + colIndex) % 2 === 0;
                const isKingCheck = game.inCheck() && cellData && cellData[1] === "K" && cellData[0] === game.turn();

                return (
                  <div
                    key={sq}
                    onClick={() => onSquareClick(rowIndex, colIndex)}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => onDropHandler(e, rowIndex, colIndex)}
                    className={`w-12 h-12 sm:w-14 sm:h-14 relative flex items-center justify-center text-4xl cursor-pointer
                      ${isLightSq ? "bg-[#1e293b]" : "bg-[#334155]"}
                      ${selected?.name === sq ? "bg-purple-500/30 ring-2 ring-purple-400 z-10" : ""}
                      ${invalidSquare === sq ? "bg-red-500/60" : ""}
                      ${isKingCheck ? "king-alert-active z-10" : ""}
                      transition-all duration-200`}
                  >
                    {cellData && (
                      <span
                        draggable
                        onDragStart={(e) => onDragStartHandler(e, sq)}
                        className={`z-20 select-none ${cellData[0] === "w" ? "text-white white-piece-vibrancy" : "text-black"}`}
                      >
                        {PIECES[cellData]}
                      </span>
                    )}

                    {legalMoves.includes(sq) && (
                      <div className="absolute z-30 w-3 h-3 bg-purple-400 rounded-full opacity-60 shadow-[0_0_8px_#a855f7]"></div>
                    )}
                  </div>
                );
              })
            )}
          </div>

          <div className="absolute bottom-1 left-6 right-6 flex justify-around algebraic-tag">
            {columns.map(l => <span key={l}>{l}</span>)}
          </div>

          {/* MCQ UNDO POPUP (Absolute to board size) */}
          {showQuiz && (
            <div className="absolute inset-0 z-[120] flex items-center justify-center p-2">
              <div className="board-relative-modal w-full h-full rounded-lg flex flex-col items-center justify-center text-center p-4">
                {quizError ? (
                  <div className="flex flex-col items-center">
                    <h2 className="text-2xl font-black text-red-500 mb-6 uppercase tracking-tight">{quizError}</h2>
                    <button onClick={() => setShowQuiz(false)} className="px-10 py-3 bg-slate-700 hover:bg-slate-600 rounded-full font-bold transition-all uppercase text-xs">Close</button>
                  </div>
                ) : (
                  <div className="w-full">
                    <h2 className="text-xl font-black text-purple-400 mb-2 uppercase italic tracking-widest">Verify Undo</h2>
                    <p className="text-[10px] text-slate-400 mb-6 italic">Answer correctly to revert.</p>
                    <p className="text-lg font-bold mb-8 text-white px-2 tracking-tight">{currentQuiz.q}</p>
                    <div className="grid grid-cols-2 gap-3 w-full px-4">
                      {currentQuiz.options.map(opt => (
                        <button key={opt} onClick={() => handleQuizAnswer(opt)} className="py-3 bg-indigo-900/40 hover:bg-purple-600 border border-purple-500/30 rounded-xl text-sm font-bold transition-all active:scale-95">{opt}</button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* GAME OVER POPUP (Absolute strictly within Board container) */}
          {game.isGameOver() && (
            <div className="absolute inset-0 z-[130] flex items-center justify-center p-2">
              <div className="board-relative-modal w-full h-full rounded-lg flex flex-col items-center justify-center text-center p-6 border-2 border-purple-600/60 shadow-[0_0_40px_rgba(168,85,247,0.2)]">
                <h2 className="text-5xl font-black text-red-500 mb-2 uppercase italic tracking-tighter">
                  {game.isCheckmate() ? "Checkmate!" : "Draw Match"}
                </h2>
                <div className="h-1 w-20 bg-purple-500 rounded-full opacity-40 mb-6"></div>
                <p className="text-2xl font-bold text-indigo-300 mb-10 tracking-widest uppercase">
                  {game.isCheckmate() ? (game.turn() === 'w' ? "BLACK WON" : "WHITE WON") : "STALEMATE"}
                </p>
                <button 
                  onClick={resetArenaHandler} 
                  className="px-14 py-4 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-black rounded-full shadow-lg active:scale-95 transition-all uppercase tracking-widest text-sm"
                >
                  New Match
                </button>
              </div>
            </div>
          )}

          {/* Promotion choice overlay */}
          {pendingPromotion && (
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center rounded-lg">
              <div className="bg-slate-900 border-2 border-purple-500 p-4 rounded-2xl flex gap-3 shadow-2xl">
                {['q', 'r', 'b', 'n'].map(type => (
                  <button key={type} onClick={() => finalizeMoveExecution(pendingPromotion.from, pendingPromotion.to, type)}
                    className="w-12 h-12 bg-white text-black text-2xl flex items-center justify-center rounded-lg hover:bg-purple-600 hover:text-white transition-all transform hover:scale-110 shadow-lg">
                    {PIECES[(game.turn() === 'w' ? 'w' : 'b') + type.toUpperCase()]}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* --- MOVES LOG PANEL (W | B PARALLEL) --- */}
        <div className="w-full lg:w-80 flex flex-col gap-5">
          
          <div className={`p-5 rounded-2xl text-center shadow-lg border-2 font-black tracking-widest transition-all
            ${game.turn() === 'w' ? 'bg-indigo-50 text-indigo-900 border-indigo-100' : 'bg-slate-800 text-indigo-200 border-indigo-900/50'}`}>
            {game.isGameOver() ? "MATCH FINISHED" : `${game.turn() === 'w' ? "WHITE" : "BLACK"}'S TURN`}
          </div>

          <div className="bg-[#111827] rounded-xl overflow-hidden border border-white/5 shadow-inner flex flex-col h-[380px]">
            <div className="bg-[#1f2937] py-3 px-4 flex justify-between items-center text-[10px] font-bold text-slate-400 uppercase tracking-widest border-b border-white/10">
              <div className="w-8 text-center opacity-50">#</div>
              <div className="flex-1 text-center border-x border-white/5">WHITE (W)</div>
              <div className="flex-1 text-center">BLACK (B)</div>
            </div>
            
            <div className="flex-1 overflow-y-auto moves-scroller-ui">
              {movesTable.length > 0 ? movesTable.map((rowEntry, idx) => (
                <div key={idx} className="flex items-center text-[12px] font-mono border-b border-white/5 hover:bg-white/5 transition-colors">
                  <div className="w-8 py-3 bg-[#1f2937]/30 text-slate-500 font-bold border-r border-white/5 text-center">
                    {rowEntry.round}
                  </div>
                  <div className="flex-1 py-3 text-center text-white font-bold border-r border-white/5 bg-[#111827]">
                    {rowEntry.white}
                  </div>
                  <div className="flex-1 py-3 text-center text-indigo-400 font-bold bg-[#111827]">
                    {rowEntry.black || <span className="opacity-20">...</span>}
                  </div>
                </div>
              )) : (
                <div className="h-full flex flex-col items-center justify-center opacity-30 px-6 text-center">
                  <p className="text-xs italic">Awaiting move sequences...</p>
                </div>
              )}
            </div>
          </div>

          <div className="grid gap-3">
            <button
              onClick={triggerUndoQuiz}
              disabled={game.isGameOver()}
              className={`py-4 rounded-xl font-black transition-all shadow-md text-sm border
                ${game.isGameOver() ? 'bg-slate-900 text-slate-700 border-slate-800 cursor-not-allowed' : 'bg-indigo-900/20 text-indigo-400 border-indigo-500/30 hover:bg-indigo-900/40 active:scale-95'}`}
            >
              Undo Last Action
            </button>
            <button onClick={resetArenaHandler} className="py-4 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl font-black shadow-md text-sm border border-slate-700 transition-all active:scale-95 uppercase tracking-wide">
              Reset Game
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};

export default ChessGame;