// src/components/GameCard.jsx
import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

const GameCard = ({ title, description, path, icon: Icon, color }) => {
  return (
    <Link to={path} className="group relative block">
      {/* Background Glow Effect */}
      <div className={`absolute -inset-0.5 bg-gradient-to-r ${color} rounded-2xl blur opacity-20 group-hover:opacity-60 transition duration-500`}></div>
      
      <div className="relative flex flex-col h-full p-8 bg-slate-900 border border-slate-800 rounded-2xl hover:border-transparent transition-all duration-300">
        <div className={`w-12 h-12 rounded-lg flex items-center justify-center mb-6 bg-slate-800 group-hover:scale-110 transition-transform duration-300`}>
          <Icon className="text-purple-400" size={28} />
        </div>
        
        <h3 className="text-2xl font-bold text-white mb-2 group-hover:text-purple-400 transition-colors">
          {title}
        </h3>
        
        <p className="text-slate-400 text-sm leading-relaxed mb-6">
          {description}
        </p>
        
        <div className="mt-auto flex items-center text-purple-400 font-semibold text-sm uppercase tracking-wider">
          Play Now <ArrowRight size={16} className="ml-2 group-hover:translate-x-2 transition-transform" />
        </div>
      </div>
    </Link>
  );
};

export default GameCard;