// src/components/Navbar.jsx
import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Gamepad2, Menu, X, ChevronLeft } from 'lucide-react';

/**
 * PROJECT: BRAINPLAY ARENA
 * DEVELOPER: ASIF
 * COMPONENT: NAVBAR V8.0 (FORCED PADDING + RESTORED MENU)
 */

const Navbar = () => {
  // Mobile menu open/close karne ke liye state
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  // Saare navigation links ek array mein
  const navItems = [
    { name: 'Home', path: '/' },
    { name: 'Chess', path: '/chess' },
    { name: 'Chess Bot', path: '/chess-bot' },
    { name: 'Daily Puzzle', path: '/daily-puzzle' },
    { name: 'Sudoku', path: '/sudoku' },
    { name: 'Memory Puzzle', path: '/number-puzzle' }
  ];

  // Menu toggle function
  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const isNotHome = location.pathname !== '/';

  return (
    <nav 
      className="bg-slate-900/80 text-white sticky top-0 z-[1000] border-b border-purple-500/30 shadow-xl backdrop-blur-md"
      /* FORCE PADDING: Punch-hole aur notch protection ke liye */
      style={{ paddingTop: '45px', paddingBottom: '15px' }}
    >
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center">
          
          {/* Logo & Back Button Section */}
          <div className="flex items-center gap-2">
            {isNotHome && (
              <button 
                onClick={() => navigate(-1)} 
                className="p-2 bg-slate-800/50 rounded-lg active:scale-95 transition-all mr-1"
              >
                <ChevronLeft size={24} className="text-purple-400" />
              </button>
            )}
            
            <Link 
              to="/" 
              className="flex items-center gap-2 text-2xl font-black bg-gradient-to-r from-purple-400 to-pink-500 bg-clip-text text-transparent uppercase tracking-tighter transition-transform active:scale-95"
              onClick={() => setIsMenuOpen(false)}
            >
              <Gamepad2 className="text-purple-500" size={32} />
              <span className="hidden sm:inline">BrainPlay Arena</span>
              <span className="sm:hidden">BPA</span>
            </Link>
          </div>

          {/* Desktop Navigation Links */}
          <div className="hidden lg:flex items-center space-x-8 font-bold text-sm uppercase tracking-widest">
            {navItems.map((item) => (
              <Link 
                key={item.name} 
                to={item.path} 
                className="hover:text-purple-400 transition-all duration-300 relative group"
              >
                {item.name}
                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-purple-500 transition-all duration-300 group-hover:w-full"></span>
              </Link>
            ))}
          </div>

          {/* Mobile Menu Button */}
          <div className="lg:hidden flex items-center">
            <button 
              onClick={toggleMenu}
              className="text-purple-400 p-2 focus:outline-none transition-transform active:scale-90"
              aria-label="Toggle Menu"
            >
              {isMenuOpen ? <X size={30} /> : <Menu size={30} />}
            </button>
          </div>
        </div>

        {/* RESTORED: Original Mobile Menu Logic & Style */}
        <div 
          className={`lg:hidden overflow-hidden transition-all duration-500 ease-in-out ${
            isMenuOpen ? 'max-h-[500px] opacity-100 mt-4' : 'max-h-0 opacity-0'
          }`}
        >
          <div className="flex flex-col space-y-2 pb-4">
            {navItems.map((item) => (
              <Link
                key={item.name}
                to={item.path}
                onClick={() => setIsMenuOpen(false)}
                className="px-4 py-3 rounded-xl bg-slate-800/50 border border-white/5 hover:border-purple-500/50 hover:bg-purple-500/10 font-bold uppercase tracking-widest text-xs transition-all"
              >
                {item.name}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;