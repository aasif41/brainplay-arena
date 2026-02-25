// src/App.js
import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import ChessGame from './pages/ChessGame';
import ChessBot from './pages/ChessBot'; 
import ChessPuzzle from './pages/ChessPuzzle';
import Sudoku from './pages/Sudoku';
import NumberPuzzle from './pages/NumberPuzzle';

function App() {
  return (
    <Router>
      {/* App-like feel ke liye humne overflow-x-hidden aur 
          mobile friendly selection colors add kiye hain
      */}
      <div className="min-h-screen bg-slate-950 text-slate-50 selection:bg-purple-500/30 overflow-x-hidden">
        <Navbar />
        
        {/* Main padding-top ensures content is below the status bar/notch */}
        <main className="container mx-auto px-4 py-6 md:py-8 mb-20">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/chess" element={<ChessGame />} />
            <Route path="/chess-bot" element={<ChessBot />} />
            <Route path="/daily-puzzle" element={<ChessPuzzle />} />
            <Route path="/sudoku" element={<Sudoku />} />
            <Route path="/number-puzzle" element={<NumberPuzzle />} />
          </Routes>
        </main>
        
        {/* FIX: Footer tag was closed with </div> instead of </footer> */}
        <footer className="py-10 text-center text-slate-600 border-t border-slate-900/50 text-[10px] uppercase tracking-[0.3em]">
          <p>© 2026 BrainPlay Arena. Optimized for Mobile.</p>
        </footer>
      </div>
    </Router>
  );
}

export default App;