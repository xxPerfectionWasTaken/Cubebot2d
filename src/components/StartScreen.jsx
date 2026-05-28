import { useState, useEffect } from 'react';

export default function StartScreen({ onStart, highScore }) {
  const [pulse, setPulse] = useState(false);

  useEffect(() => {
    const t = setInterval(() => setPulse(p => !p), 800);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="relative w-full min-h-screen flex flex-col items-center justify-center overflow-hidden px-4">
      {/* Background orbs */}
      <div className="absolute top-20 left-1/4 w-96 h-96 bg-violet-600 opacity-20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-20 right-1/4 w-80 h-80 bg-fuchsia-500 opacity-20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-indigo-500 opacity-10 rounded-full blur-2xl pointer-events-none" />

      {/* Grid bg */}
      <div className="absolute inset-0 opacity-5" style={{backgroundImage: 'linear-gradient(#a78bfa 1px, transparent 1px), linear-gradient(90deg, #a78bfa 1px, transparent 1px)', backgroundSize: '40px 40px'}} />

      <div className="relative z-10 text-center max-w-2xl">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 bg-violet-500/20 border border-violet-500/40 rounded-full px-4 py-1.5 mb-6">
          <span className="text-violet-300 text-sm font-medium">🎮 Endless Runner</span>
        </div>

        {/* Title */}
        <h1 className="text-7xl md:text-8xl font-black text-white leading-none tracking-tight mb-2">
          CUBE<span className="bg-gradient-to-r from-violet-400 via-fuchsia-400 to-indigo-400 bg-clip-text text-transparent">BOT</span>
        </h1>
        <p className="text-gray-400 text-lg mb-10 leading-relaxed">
          Dodge obstacles, grab power-ups, and survive as long as you can.
          <br />How far can you run?
        </p>

        {/* High score */}
        {highScore > 0 && (
          <div className="inline-flex items-center gap-3 bg-gray-800/60 border border-gray-700/60 rounded-2xl px-6 py-3 mb-8">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-yellow-400"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
            <span className="text-gray-300 text-sm font-medium">Best: <span className="text-yellow-400 font-bold">{highScore}</span></span>
          </div>
        )}

        {/* Controls info */}
        <div className="flex flex-wrap justify-center gap-4 mb-10">
          {[['SPACE / ↑', 'Jump'], ['↓ / S', 'Slide'], ['Double Jump', '⚡ Mid-air']].map(([key, label]) => (
            <div key={key} className="bg-gray-800/60 border border-gray-700/50 rounded-xl px-4 py-2.5 flex items-center gap-2">
              <kbd className="bg-gray-700 text-violet-300 text-xs font-mono px-2 py-0.5 rounded">{key}</kbd>
              <span className="text-gray-400 text-sm">{label}</span>
            </div>
          ))}
        </div>

        <button
          onClick={onStart}
          className={`group relative bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white font-bold text-xl px-12 py-4 rounded-2xl shadow-2xl shadow-violet-900/50 transition-all duration-300 hover:scale-105 hover:-translate-y-0.5 ${ pulse ? 'shadow-violet-500/60' : 'shadow-violet-900/40'}`}
        >
          <span className="relative z-10">▶ START GAME</span>
          <div className="absolute inset-0 rounded-2xl bg-white opacity-0 group-hover:opacity-10 transition-opacity" />
        </button>

        <p className="text-gray-600 text-xs mt-6">Also playable on mobile — tap to jump!</p>
      </div>
    </div>
  );
}
