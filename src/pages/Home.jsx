// src/pages/Home.jsx
import React from 'react';
import { Gamepad2, Hash, Grid3X3, Trophy, Bot, Sparkles, Activity } from 'lucide-react';
import GameCard from '../components/GameCard';

/**
 * PROJECT: BRAINPLAY ARENA
 * VERSION: 12.0 (STAGGERED ANIMATION & DYNAMIC HUD)
 * STYLE: Elite App Interface with Motion Physics
 */

const Home = () => {
  const games = [
    { title: 'Chess Arena', path: '/chess', desc: 'Strategic PvP Combat', icon: Gamepad2, color: 'from-indigo-600 to-blue-700' },
    { title: 'BrainBot', path: '/chess-bot', desc: 'Elite AI Engine', icon: Bot, color: 'from-purple-600 to-indigo-700' },
    { title: 'Daily Puzzle', path: '/daily-puzzle', desc: 'Master Your Tactics', icon: Trophy, color: 'from-amber-500 to-orange-600' },
    { title: 'Sudoku Pro', path: '/sudoku', desc: 'Pure Logic System', icon: Grid3X3, color: 'from-emerald-600 to-teal-700' },
    { title: 'Memory Matrix', path: '/number-puzzle', desc: 'Neural Recall Protocol', icon: Hash, color: 'from-rose-600 to-pink-700' },
  ];

  return (
    <div className="py-2 px-1 page-fade-in relative">
      
      {/* BACKGROUND DECORATION (Subtle app vibes) */}
      <div className="absolute -top-20 -left-20 w-64 h-64 bg-indigo-600/10 blur-[120px] pointer-events-none"></div>
      
      {/* APP HEADER SECTION */}
      <div className="mb-12 px-2 relative z-10">
        <div className="flex items-center gap-2 mb-3">
          <Sparkles className="text-amber-400" size={14} />
        </div>

        <h1 className="text-5xl font-black tracking-tighter uppercase leading-[0.9] italic text-white drop-shadow-2xl">
          BRAINPLAY <br/>
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-400 to-indigo-500">
            ARENA
          </span>
        </h1>
        
        <div className="flex items-center gap-4 mt-6">
           <div className="h-[2px] w-12 bg-indigo-500 rounded-full"></div>
           <p className="text-slate-500 text-[10px] font-bold uppercase tracking-[0.4em]">Select Your Mission</p>
        </div>
      </div>
      
      {/* STAGGERED GRID: Optimized for smooth vertical scrolling */}
      <div className="grid grid-cols-1 gap-5 max-w-lg mx-auto pb-20 relative z-10">
        {games.map((game, index) => (
          <div 
            key={game.title} 
            className="animate-in fade-in slide-in-from-bottom-8 duration-700 fill-mode-both"
            style={{ animationDelay: `${index * 150}ms` }}
          >
            <GameCard {...game} />
          </div>
        ))}
      </div>

      
    </div>
  );
};

export default Home;