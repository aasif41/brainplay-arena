// src/pages/Home.jsx
import React from 'react';
import { Gamepad2, Hash, Grid3X3, Trophy, Bot } from 'lucide-react';
import GameCard from '../components/GameCard';

const Home = () => {
  const games = [
    { title: 'Chess Arena', path: '/chess', desc: 'Strategic battles against friends.', icon: Gamepad2, color: 'from-purple-500 to-blue-500' },
    { title: 'Chess Bot', path: '/chess-bot', desc: 'Test your skills against the BrainBot engine.', icon: Bot, color: 'from-indigo-500 to-cyan-500' }, // New Bot Game Card
    { title: 'Daily Puzzle', path: '/daily-puzzle', desc: 'A new chess challenge every day.', icon: Trophy, color: 'from-yellow-500 to-orange-500' },
    { title: 'Sudoku', path: '/sudoku', desc: 'The classic number placement game.', icon: Grid3X3, color: 'from-green-500 to-teal-500' },
    { title: 'Memory Puzzle', path: '/number-puzzle', desc: 'Solve the series logic puzzle.', icon: Hash, color: 'from-pink-500 to-rose-500' },
  ];

  return (
    <div className="py-12">
      <div className="text-center mb-16">
        <h1 className="text-6xl font-black mb-4 tracking-tight uppercase">
          BRAINPLAY <span className="text-purple-500">ARENA</span>
        </h1>
        <p className="text-slate-400 text-xl">The ultimate destination for strategy and logic games.</p>
      </div>
      
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
        {games.map((game) => (
          <GameCard key={game.title} {...game} />
        ))}
      </div>
    </div>
  );
};

export default Home;