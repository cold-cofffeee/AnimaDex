import React, { useMemo } from 'react';
import { Star, PawPrint, User } from 'lucide-react';
import { getLeagueInfo } from '../data/leagues';
import type { UserProfile, AnimalInfo } from '../types';
import { lightImpact } from '../services/haptics';

interface GameHUDProps {
  userProfile: UserProfile;
  bag: AnimalInfo[];
  collectedCount: number;
  onLeagueClick: () => void;
  onProfileClick: () => void;
}

const StatChip: React.FC<{ icon: React.ReactNode; value: string | number; }> = ({ icon, value }) => (
    <div className="flex items-center gap-1 sm:gap-2 bg-gradient-to-br from-[var(--bg-steel-gray)] to-[var(--bg-slate-gray)] px-2 py-1 sm:px-3 sm:py-2 rounded-full border border-white/10 shadow-lg transition-all duration-300 hover:scale-105 hover:shadow-[var(--accent-teal)]/40 hover:shadow-lg">
        {icon}
        <span className="text-sm sm:text-md font-bold text-white">{value}</span>
    </div>
);


const GameHUD: React.FC<GameHUDProps> = ({ userProfile, bag, collectedCount, onLeagueClick, onProfileClick }) => {
  const { points, displayName, profileAnimalScientificName } = userProfile;
  const { currentLeague, progressPercent } = getLeagueInfo(points);
  const LeagueIcon = currentLeague.Icon;
  
  const profileAnimal = useMemo(() => {
    return bag.find(a => a.scientificName === profileAnimalScientificName);
  }, [bag, profileAnimalScientificName]);

  const handleProfileClick = () => {
    lightImpact();
    onProfileClick();
  };

  const handleLeagueClick = () => {
    lightImpact();
    onLeagueClick();
  };
  
  return (
    <header className="fixed top-0 left-0 right-0 z-30 p-3 header-bg-pattern">
      <div className="container mx-auto flex items-center justify-between max-w-7xl px-2 sm:px-4 h-16">
        
        {/* Left Side: Player Info */}
        <div className="flex items-center gap-4">
            <button
                onClick={handleProfileClick}
                className="group flex-shrink-0 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-transparent focus:ring-[var(--accent-amber)] rounded-full"
                aria-label={`View profile for ${displayName}`}
            >
                <div className="w-16 h-16 bg-[var(--bg-deep-forest)] rounded-full flex items-center justify-center border-2 border-[var(--accent-teal)] overflow-hidden shadow-lg transition-all duration-300 group-hover:ring-4 group-hover:ring-[var(--accent-amber)]/50">
                    {profileAnimal?.imageDataUrl ? (
                        <img src={profileAnimal.imageDataUrl} alt={profileAnimal.animalName} className="w-full h-full object-cover"/>
                    ) : (
                        <User size={32} className="text-gray-400" />
                    )}
                </div>
            </button>
            <div className="flex flex-col gap-1">
                <p className="font-bold text-white text-lg leading-tight truncate max-w-[120px] sm:max-w-[150px]">{displayName}</p>
                <button
                    onClick={handleLeagueClick}
                    className="group flex flex-col items-start focus:outline-none"
                    aria-label={`Current league: ${currentLeague.name}. Click to see tiers.`}
                >
                    <div className="flex items-center gap-2">
                        <div className="w-6 h-6 transition-transform group-hover:scale-110">
                           <LeagueIcon className="w-full h-full" />
                        </div>
                        <span className="text-sm font-semibold text-gray-300 group-hover:text-white transition-colors">{currentLeague.name}</span>
                    </div>
                    <div className="w-full max-w-[120px] mt-1.5">
                        <div className="h-2 bg-black/50 rounded-full overflow-hidden border border-white/20 group-hover:border-white/40 transition-colors">
                            <div 
                                className="h-full bg-gradient-to-r from-[var(--accent-teal)] to-[var(--accent-amber)] transition-all duration-500 rounded-full"
                                style={{ width: `${progressPercent}%` }}
                            />
                        </div>
                    </div>
                </button>
            </div>
        </div>

        {/* Right Side: Stats */}
        <div className="flex items-center gap-2 sm:gap-4">
            <StatChip 
                icon={<PawPrint className="w-4 h-4 sm:w-[18px] sm:h-[18px] text-[var(--accent-teal)]" />}
                value={collectedCount}
            />
             <StatChip 
                icon={<Star className="w-4 h-4 sm:w-[18px] sm:h-[18px] text-[var(--accent-amber)] fill-current" />}
                value={points.toLocaleString()}
            />
        </div>
      </div>
    </header>
  );
};

export default GameHUD;