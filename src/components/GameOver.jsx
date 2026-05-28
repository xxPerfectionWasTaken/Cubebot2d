export default function GameOver({ score, highScore, onRestart, onMenu }) {
  const isNewBest = score >= highScore && score > 0;

  return (
    <div className="relative w-full min-h-screen flex flex-col items-center justify-center overflow-hidden px-4">
      <div className="absolute top-20 left-1/3 w-80 h-80 bg-red-600 opacity-15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-20 right-1/3 w-72 h-72 bg-orange-500 opacity-15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute inset-0 opacity-5" style={{backgroundImage: 'linear-gradient(#f87171 1px, transparent 1px), linear-gradient(90deg, #f87171 1px, transparent 1px)', backgroundSize: '40px 40px'}} />

      <div className="relative z-10 text-center max-w-md w-full">
        <div className="text-6xl mb-4">{isNewBest ? '🏆' : '💀'}</div>
        <h2 className="text-5xl font-black text-white mb-2 tracking-tight">
          {isNewBest ? 'NEW BEST!' : 'GAME OVER'}
        </h2>
        <p className="text-gray-400 mb-8">{isNewBest ? 'You crushed your old record!' : 'You ran into something...'}</p>

        <div className="bg-gray-800/70 border border-gray-700/60 rounded-2xl p-6 mb-8 backdrop-blur-sm">
          <div className="flex justify-around">
            <div className="text-center">
              <p className="text-gray-500 text-xs uppercase tracking-widest mb-1">Score</p>
              <p className="text-4xl font-black text-white">{score}</p>
            </div>
            <div className="w-px bg-gray-700" />
            <div className="text-center">
              <p className="text-gray-500 text-xs uppercase tracking-widest mb-1">Best</p>
              <p className="text-4xl font-black text-yellow-400">{highScore}</p>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <button
            onClick={onRestart}
            className="flex-1 bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white font-bold text-lg py-3.5 rounded-xl shadow-xl shadow-violet-900/40 transition-all duration-200 hover:scale-105"
          >
            ▶ Play Again
          </button>
          <button
            onClick={onMenu}
            className="flex-1 bg-gray-800 hover:bg-gray-700 border border-gray-700 text-gray-300 font-bold text-lg py-3.5 rounded-xl transition-all duration-200 hover:scale-105"
          >
            ← Menu
          </button>
        </div>
      </div>
    </div>
  );
}
