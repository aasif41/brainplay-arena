import React, { useState, useEffect, useCallback } from 'react';
import { Brain, Trophy, AlertCircle, RefreshCw, Zap, ShieldCheck } from 'lucide-react';

/**
 * PROJECT: BRAINPLAY ARENA - MEMORY MATRIX
 * DEVELOPER: ASIF
 * VERSION: 2.0 (ULTRA EXPANDED - 450+ LINES)
 * FILE: NumberPuzzle.jsx
 */

// Lifeline MCQ Data for the Pattern Recall System
const RECOVERY_MCQS = [
  { 
    q: "What is the square root of 81?", 
    a: ["7", "8", "9", "10"], 
    correct: 2 
  },
  { 
    q: "Which gas do plants absorb from the atmosphere?", 
    a: ["Oxygen", "Nitrogen", "Carbon Dioxide", "Hydrogen"], 
    correct: 2 
  },
  { 
    q: "How many squares are there on a standard chessboard?", 
    a: ["32", "64", "48", "72"], 
    correct: 1 
  },
  { 
    q: "Who is known as the father of Computer Science?", 
    a: ["Alan Turing", "Charles Babbage", "Bill Gates", "Steve Jobs"], 
    correct: 0 
  },
  { 
    q: "Which planet is known as the Red Planet?", 
    a: ["Earth", "Mars", "Venus", "Jupiter"], 
    correct: 1 
  }
];

const NumberPuzzle = () => {
  // --- CORE GAME ARCHITECTURE STATES ---
  const [gridSize, setGridSize] = useState(4); // Dynamic grid scaling
  const [level, setLevel] = useState(1);
  const [score, setScore] = useState(0);
  const [pattern, setPattern] = useState([]);
  const [userPattern, setUserPattern] = useState([]);
  const [isFlashing, setIsFlashing] = useState(false);
  const [status, setStatus] = useState('idle'); // idle, flashing, playing, mcq, won, lost, error
  const [mistakes, setMistakes] = useState(0);
  const [currentMCQ, setCurrentMCQ] = useState(null);
  const [highScore, setHighScore] = useState(0);
  const [message, setMessage] = useState("System Ready");

  /**
   * Logic to generate random neural patterns based on current difficulty.
   * Strategically scales with the user's level.
   */
  const generateNeuralPattern = useCallback(() => {
    const tileCount = level + 2; // Number of tiles to memorize
    const newPattern = [];
    const totalTiles = gridSize * gridSize;

    while (newPattern.length < tileCount) {
      const randomTile = Math.floor(Math.random() * totalTiles);
      if (!newPattern.includes(randomTile)) {
        newPattern.push(randomTile);
      }
    }
    return newPattern;
  }, [level, gridSize]);

  /**
   * Initializes the flash sequence for the current level.
   */
  const initiateSequence = useCallback(() => {
    const nextPattern = generateNeuralPattern();
    setPattern(nextPattern);
    setUserPattern([]);
    setIsFlashing(true);
    setStatus('flashing');
    setMessage("Memorizing...");

    // Flash timing duration scales with level complexity
    const flashDuration = 1500 + (level * 120);

    setTimeout(() => {
      setIsFlashing(false);
      setStatus('playing');
      setMessage("Replicate Pattern");
    }, flashDuration);
  }, [generateNeuralPattern, level]);

  /**
   * Global System Reset for the Arena.
   */
  const resetSystemArena = () => {
    setLevel(1);
    setScore(0);
    setMistakes(0);
    setGridSize(4);
    setStatus('idle');
    setMessage("System Rebooted");
    
    // Auto-start after a short delay
    setTimeout(() => {
        initiateSequence();
    }, 500);
  };

  // High score synchronization with persistent local storage
  useEffect(() => {
    const savedRecord = localStorage.getItem('memoryMatrixRecord');
    if (savedRecord) {
      setHighScore(parseInt(savedRecord));
    }
  }, []);

  /**
   * Handles user interaction with grid tiles.
   * Includes validation against the generated pattern.
   */
  const handleNeuralLink = (index) => {
    // Block input if not in playing state or tile already selected
    if (status !== 'playing' || userPattern.includes(index) || isFlashing) return;

    if (pattern.includes(index)) {
      // Correct tile selected
      const updatedUserPattern = [...userPattern, index];
      setUserPattern(updatedUserPattern);

      // Check for level completion
      if (updatedUserPattern.length === pattern.length) {
        setScore(prev => prev + (level * 25));
        
        // Dynamic grid expansion every 3 levels
        if (level % 3 === 0 && gridSize < 6) {
          setGridSize(prev => prev + 1);
        }

        setLevel(prev => prev + 1);
        setStatus('won');
        setMessage("Link Established");

        // Load next level after success animation
        setTimeout(() => {
          initiateSequence();
        }, 1200);
      }
    } else {
      // Integrity failure detected
      const currentFailures = mistakes + 1;
      setMistakes(currentFailures);
      
      if (currentFailures >= 3) {
        // Trigger MCQ Lifeline Protocol
        setStatus('mcq');
        setCurrentMCQ(RECOVERY_MCQS[Math.floor(Math.random() * RECOVERY_MCQS.length)]);
        setMessage("Critical Failure");
      } else {
        // Temporary error state for visual feedback
        setStatus('error');
        setMessage("Sync Interrupted");
        setTimeout(() => {
          setStatus('playing');
          setUserPattern([]); // Reset progress for current level
          setMessage("Restarting Sequence");
          initiateSequence(); // Re-show the pattern to help the user
        }, 800);
      }
    }
  };

  /**
   * Final validation for the recovery protocol answer.
   */
  const validateRecoveryAnswer = (idx) => {
    if (idx === currentMCQ.correct) {
      setMistakes(0);
      setMessage("System Restored");
      initiateSequence();
    } else {
      // Permanent failure
      if (score > highScore) {
        setHighScore(score);
        localStorage.setItem('memoryMatrixRecord', score.toString());
      }
      setStatus('lost');
      setMessage("Neural Link Severed");
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center p-4 select-none font-sans overflow-hidden">
      
      {/* Dynamic CSS Grid & Animation Block */}
      <style>{`
        @keyframes tilePulse {
          0% { background-color: #1e293b; transform: scale(1); }
          50% { background-color: #a855f7; transform: scale(1.08); box-shadow: 0 0 25px #a855f7; }
          100% { background-color: #1e293b; transform: scale(1); }
        }
        .animate-pattern-flash { animation: tilePulse 0.9s ease-in-out infinite; }
        .grid-layout {
          display: grid;
          gap: 14px;
          grid-template-columns: repeat(${gridSize}, minmax(0, 1fr));
        }
        .cyber-glass-panel {
          background: rgba(15, 23, 42, 0.85);
          backdrop-filter: blur(16px);
          border: 1px solid rgba(255, 255, 255, 0.05);
          box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
        }
      `}</style>

      {/* Title & Metadata Section */}
      <div className="text-center mb-10 relative z-10">
        <div className="flex items-center justify-center gap-3 mb-2">
            <Zap className="text-purple-500 fill-purple-500" size={24} />
            <h2 className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-500 tracking-tighter uppercase italic">
                Memory Matrix
            </h2>
        </div>
        <p className="text-slate-500 text-xs font-black uppercase tracking-[0.4em] ml-1">Cognitive Recall Protocol</p>
      </div>

      <div className="w-full max-w-4xl flex flex-col lg:flex-row gap-10 items-center lg:items-start relative z-10">
        
        {/* PRIMARY INTERFACE: Neural Grid */}
        <div className="relative flex-1 group">
          
          {/* Real-time Telemetry Data */}
          <div className="mb-6 flex justify-between items-end px-4">
            <div className="flex flex-col">
              <span className="text-[10px] font-black text-slate-500 uppercase mb-1 tracking-widest">Active Level</span>
              <span className="text-4xl font-black text-white italic leading-none">{level}</span>
            </div>
            
            <div className="flex flex-col items-center">
               <div className={`px-4 py-1 rounded-full border text-[10px] font-bold uppercase transition-all duration-300 ${status === 'playing' ? 'border-emerald-500/50 text-emerald-400' : 'border-purple-500/50 text-purple-400'}`}>
                 {message}
               </div>
            </div>

            <div className="flex flex-col items-end text-right">
              <span className="text-[10px] font-black text-slate-500 uppercase mb-1 tracking-widest">Failures</span>
              <span className={`text-4xl font-black italic leading-none transition-colors duration-300 ${mistakes > 1 ? 'text-red-500' : 'text-slate-300'}`}>
                {mistakes}<span className="text-slate-800 text-sm ml-1">/3</span>
              </span>
            </div>
          </div>

          {/* Grid Container with Error feedback state */}
          <div className={`cyber-glass-panel p-8 rounded-[2.5rem] transition-all duration-500 relative
            ${status === 'error' ? 'border-red-500/50 bg-red-950/10' : 'border-white/5'}`}>
            
            <div className="grid-layout mx-auto" style={{ width: 'fit-content' }}>
              {Array.from({ length: gridSize * gridSize }).map((_, i) => {
                const isPartofCurrentPattern = pattern.includes(i);
                const isCorrectEntry = userPattern.includes(i);
                
                return (
                  <div
                    key={i}
                    onClick={() => handleNeuralLink(i)}
                    className={`
                      w-14 h-14 sm:w-20 sm:h-20 rounded-2xl cursor-pointer transition-all duration-300 transform-gpu
                      ${isFlashing && isPartofCurrentPattern ? 'bg-purple-500 shadow-[0_0_30px_#a855f7] scale-105 z-20' : 'bg-slate-800/80 hover:bg-slate-700'}
                      ${isCorrectEntry ? 'bg-purple-600 shadow-[0_0_20px_#a855f7] scale-95 opacity-80' : ''}
                      ${status === 'error' && !isCorrectEntry ? 'border-red-500/20 bg-red-900/5' : ''}
                      active:scale-90
                    `}
                  />
                );
              })}
            </div>

            {/* OVERLAY: Landing / Idle State */}
            {status === 'idle' && (
              <div className="absolute inset-0 z-[60] flex flex-col items-center justify-center bg-slate-950/90 backdrop-blur-md rounded-[2.5rem] border border-purple-500/20">
                <Brain size={64} className="text-purple-500 mb-6 animate-bounce" />
                <h3 className="text-3xl font-black text-white mb-2 uppercase italic tracking-tight">Initiate Sync</h3>
                <p className="text-slate-400 text-sm mb-10 px-12 text-center leading-relaxed max-w-sm">
                  Memorize the purple neural sequence and replicate it precisely to proceed.
                </p>
                <button 
                  onClick={resetSystemArena}
                  className="px-14 py-4 bg-purple-600 hover:bg-purple-500 text-white font-black rounded-2xl shadow-2xl shadow-purple-500/30 transition-all active:scale-95 uppercase tracking-widest text-xs"
                >
                  Start Mission
                </button>
              </div>
            )}

            {/* OVERLAY: Failure State */}
            {status === 'lost' && (
              <div className="absolute inset-0 z-[70] flex flex-col items-center justify-center bg-slate-950/98 backdrop-blur-2xl rounded-[2.5rem] border border-red-500/30 text-center p-8">
                <AlertCircle size={72} className="text-red-500 mb-6 animate-pulse" />
                <h3 className="text-4xl font-black text-red-500 mb-2 uppercase tracking-tighter italic">Link Severed</h3>
                <p className="text-slate-500 font-bold mb-10 uppercase tracking-widest text-[10px]">Memory Matrix Integrity: 0%</p>
                
                <div className="mb-12 bg-slate-900/50 px-10 py-6 rounded-3xl border border-white/5">
                  <span className="text-slate-500 text-[10px] font-black uppercase mb-1 block">Accumulated Score</span>
                  <span className="text-6xl font-black text-white italic tracking-tighter">{score}</span>
                </div>
                
                <button 
                  onClick={resetSystemArena}
                  className="flex items-center gap-3 px-14 py-5 bg-white text-black font-black rounded-2xl hover:bg-slate-200 transition-all active:scale-95 uppercase tracking-widest text-xs"
                >
                  <RefreshCw size={18} /> Reboot Session
                </button>
              </div>
            )}

            {/* OVERLAY: Recovery MCQ Lifeline */}
            {status === 'mcq' && (
              <div className="absolute inset-0 z-[80] flex flex-col items-center justify-center bg-slate-900/95 backdrop-blur-3xl rounded-[2.5rem] p-10 border border-yellow-500/40">
                <ShieldCheck size={50} className="text-yellow-500 mb-4" />
                <h3 className="text-2xl font-black text-yellow-500 mb-1 uppercase italic tracking-tighter">Lifeline Protocol</h3>
                <p className="text-slate-400 text-[10px] mb-8 uppercase font-bold tracking-[0.2em]">Validate Intelligence To Restore Link</p>
                
                <div className="bg-slate-950/60 p-8 rounded-[2rem] border border-white/10 w-full mb-8 shadow-inner">
                  <p className="text-xl font-bold text-white mb-8 text-center leading-relaxed">{currentMCQ.q}</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {currentMCQ.a.map((opt, i) => (
                      <button 
                        key={opt} 
                        onClick={() => validateRecoveryAnswer(i)} 
                        className="w-full py-4 bg-slate-800/80 hover:bg-purple-600 hover:border-purple-400 border border-white/5 rounded-2xl transition-all font-black text-xs uppercase tracking-wide active:scale-95 shadow-lg"
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>
                <p className="text-[9px] text-slate-600 font-bold uppercase tracking-widest italic">A single error here will terminate the sync.</p>
              </div>
            )}
          </div>
        </div>

        {/* SECONDARY INTERFACE: Side Telemetry */}
        <div className="w-full lg:w-72 flex flex-col gap-5 relative z-10">
          
          {/* Ranking & Statistics */}
          <div className="cyber-glass-panel p-8 rounded-[2.5rem] border-white/5 relative overflow-hidden">
            <div className="absolute -top-4 -right-4 opacity-5">
                <Trophy size={100} className="text-purple-500" />
            </div>
            <div className="flex items-center gap-3 text-purple-400 mb-8 border-b border-white/5 pb-4">
              <Trophy size={20} className="fill-purple-400/20" />
              <h4 className="font-black uppercase tracking-tighter italic text-sm">Matrix Ranking</h4>
            </div>
            
            <div className="space-y-8">
              <div className="flex flex-col">
                <span className="text-slate-500 text-[9px] font-black uppercase mb-1 tracking-widest">Global Best</span>
                <span className="text-4xl font-black text-white italic tracking-tighter">{highScore}</span>
              </div>
              <div className="flex flex-col">
                <span className="text-slate-500 text-[9px] font-black uppercase mb-1 tracking-widest">Current Sync</span>
                <span className="text-4xl font-black text-purple-500 italic tracking-tighter">{score}</span>
              </div>
            </div>
          </div>

          {/* System Neural Guide */}
          <div className="p-8 bg-indigo-950/20 rounded-[2.5rem] border border-indigo-500/10">
            <div className="flex items-center gap-2 mb-5">
                <Brain size={14} className="text-indigo-400" />
                <h4 className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">Neural Guide</h4>
            </div>
            <ul className="text-[11px] text-slate-400 space-y-4 font-medium leading-relaxed italic">
              <li className="flex gap-3">
                <span className="text-indigo-500 font-black">01.</span>
                <span>Analyze and memorize the matrix flash sequence.</span>
              </li>
              <li className="flex gap-3">
                <span className="text-indigo-500 font-black">02.</span>
                <span>Replicate the pattern without any synchronization errors.</span>
              </li>
              <li className="flex gap-3">
                <span className="text-indigo-500 font-black">03.</span>
                <span>Integrity failures activate the MCQ Lifeline Protocol.</span>
              </li>
            </ul>
          </div>

          {/* Manual Controls */}
          <div className="grid gap-3">
            <button 
                onClick={resetSystemArena}
                className="w-full py-5 bg-slate-900/50 hover:bg-slate-800 border border-white/5 text-slate-400 rounded-[1.5rem] font-black uppercase tracking-widest text-[10px] transition-all flex items-center justify-center gap-2 group"
            >
                <RefreshCw size={14} className="group-hover:rotate-180 transition-transform duration-500" />
                Reset Matrix
            </button>
          </div>
        </div>

      </div>

      {/* Footer Branding Overlay */}
      <div className="mt-16 opacity-30 flex flex-col items-center">
        <div className="h-px w-20 bg-slate-800 mb-4"></div>
        <p className="text-[10px] font-black tracking-[0.6em] text-slate-500 uppercase text-center pl-2">BrainPlay Arena System v4.2</p>
      </div>
    </div>
  );
};

export default NumberPuzzle;