
import React from 'react';
import { X, Lock } from 'lucide-react';
import { leagues } from '../data/leagues';

interface LeaguesModalProps {
  isOpen: boolean;
  onClose: () => void;
  totalPoints: number;
}

const LeaguesModal: React.FC<LeaguesModalProps> = ({ isOpen, onClose, totalPoints }) => {
  if (!isOpen) {
    return null;
  }

  const currentLeagueIndex = leagues.findIndex(l => totalPoints >= l.minPoints && totalPoints <= l.maxPoints) ?? leagues.length - 1;

  return (
    <div
      className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="bg-[var(--bg-deep-forest)] rounded-2xl p-6 border-2 border-[var(--accent-teal)] w-full max-w-md relative text-white animate-slide-up-fade flex flex-col max-h-[80vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="flex justify-between items-center mb-4 flex-shrink-0 border-b border-[var(--accent-amber)]/20 pb-4">
            <h2 className="text-2xl font-bold" style={{ fontFamily: 'var(--font-title)' }}>League Tiers</h2>
            <button
                onClick={onClose}
                className="p-2 rounded-full hover:bg-[var(--bg-slate-gray)] transition-colors"
                aria-label="Close"
            >
                <X size={24} />
            </button>
        </header>

        <main className="overflow-y-auto flex-grow pr-2 -mr-2 space-y-4">
            {leagues.map((league, index) => {
                const isCurrent = index === currentLeagueIndex;
                const isUnlocked = totalPoints >= league.minPoints;
                const Icon = league.Icon;
                
                let progressPercent = 0;
                if(isUnlocked && league.maxPoints !== Infinity) {
                    if (isCurrent) {
                        const pointsInLeague = totalPoints - league.minPoints;
                        const leagueRange = league.maxPoints - league.minPoints + 1;
                        progressPercent = (pointsInLeague / leagueRange) * 100;
                    } else {
                        progressPercent = 100;
                    }
                }

                return (
                    <div
                        key={league.name}
                        className={`p-4 rounded-lg flex items-center gap-4 transition-all duration-300 ${isCurrent ? 'bg-[var(--bg-slate-gray)] border border-[var(--accent-amber)]' : 'bg-black/30'} ${!isUnlocked ? 'opacity-60' : ''}`}
                    >
                        <div className="relative flex-shrink-0 w-16 h-16 flex items-center justify-center">
                           <Icon className={`w-full h-full ${!isUnlocked ? 'grayscale' : ''}`} />
                        </div>

                        <div className="flex-grow">
                            <div className="flex justify-between items-center">
                                <h3 className="text-xl font-bold">{league.name}</h3>
                                {isCurrent && <span className="text-sm font-semibold bg-[var(--accent-amber)] text-black px-2 py-0.5 rounded-full">Current</span>}
                                {!isUnlocked && <Lock size={20} className="text-gray-400" />}
                            </div>
                            <p className="text-sm text-gray-400 mb-1">
                                {league.minPoints.toLocaleString()} - {league.maxPoints === Infinity ? '∞' : (league.maxPoints).toLocaleString()} Points
                            </p>
                            {isUnlocked && (
                               <div className="h-2.5 bg-black/50 rounded-full overflow-hidden border border-white/20">
                                   <div 
                                     className="h-full bg-gradient-to-r from-[var(--accent-teal)] to-[var(--accent-amber)] transition-all duration-500 rounded-full"
                                     style={{ width: `${progressPercent}%` }}
                                   />
                               </div>
                            )}
                        </div>
                    </div>
                );
            })}
        </main>
      </div>
    </div>
  );
};

export default LeaguesModal;
