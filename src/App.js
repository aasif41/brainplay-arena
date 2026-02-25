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
      <div className="min-h-screen bg-slate-950 text-slate-50 selection:bg-purple-500/30">
        <Navbar />
        <main className="container mx-auto px-4 py-8">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/chess" element={<ChessGame />} />
            <Route path="/chess-bot" element={<ChessBot />} /> {/* Ensure path matches Navbar Link */}
            <Route path="/daily-puzzle" element={<ChessPuzzle />} />
            <Route path="/sudoku" element={<Sudoku />} />
            <Route path="/number-puzzle" element={<NumberPuzzle />} />
          </Routes>
        </main>
        
        <footer className="py-10 text-center text-slate-500 border-t border-slate-900">
          <p>© 2026 BrainPlay Arena. Built for Tribhuvan College Tech Fest.</p>
        </footer>
      </div>
    </Router>
  );
}

export default App;