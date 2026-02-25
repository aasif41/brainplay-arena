// src/components/GameCard.jsx
import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

const GameCard = ({ title, description, path, icon: Icon, color }) => {
  return (
    <Link to={path} className="group relative block w-full active:scale-[0.97] transition-all duration-300">
      
      {/* Subtle Glow beneath the card */}
      <div className={`absolute inset-x-8 -bottom-2 h-full bg-gradient-to-r ${color} opacity-10 blur-2xl group-hover:opacity-20 transition-opacity`}></div>
      
      {/* Main Glass Body */}
      <div className="relative flex items-center p-5 bg-[#0f172a]/80 backdrop-blur-2xl border border-white/[0.05] rounded-[2rem] overflow-hidden group-hover:border-indigo-500/30 transition-all duration-500">
        
        {/* Dynamic Icon Square */}
        <div className={`flex-shrink-0 w-16 h-16 rounded-2xl bg-gradient-to-br ${color} flex items-center justify-center shadow-xl group-hover:rotate-3 transition-transform`}>
          <Icon className="text-white drop-shadow-md" size={30} />
        </div>
        
        {/* Content Section */}
        <div className="ml-5 flex-1">
          <h3 className="text-xl font-black text-white italic tracking-tight uppercase leading-none mb-1">
            {title}
          </h3>
          <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest opacity-80">
            {description}
          </p>
        </div>
        
        {/* Minimalist Action Arrow */}
        <div className="w-10 h-10 rounded-full bg-white/5 border border-white/5 flex items-center justify-center text-slate-400 group-hover:bg-indigo-500 group-hover:text-white transition-all">
          <ChevronRight size={20} className="group-hover:translate-x-0.5 transition-transform" />
        </div>

        {/* Glossy Overlay for depth */}
        <div className="absolute top-0 left-0 w-full h-1/2 bg-gradient-to-b from-white/[0.03] to-transparent pointer-events-none"></div>
      </div>
    </Link>
  );
};

export default GameCard;