import React from 'react';
import { X, Star, CheckCircle } from 'lucide-react';
import type { Achievement, UserAchievementProgress } from '../types';
import { achievements as allAchievements } from '../data/achievements';

interface AchievementsModalProps {
  isOpen: boolean;
  onClose: () => void;
  userProgress: UserAchievementProgress[];
}

const AchievementItem: React.FC<{ achievement: Achievement; progress: UserAchievementProgress | undefined }> = ({ achievement, progress }) => {
    const isUnlocked = !!progress?.unlockedAt;
    const currentProgress = progress?.progress || 0;
    const progressPercent = Math.min(100, (currentProgress / achievement.goal) * 100);
    const { Icon } = achievement;

    return (
        <div className={`p-4 rounded-lg flex items-center gap-4 transition-all duration-300 ${isUnlocked ? 'bg-gradient-to-br from-[var(--bg-steel-gray)] to-[var(--bg-slate-gray)] border border-[var(--accent-teal)]' : 'bg-black/30 opacity-70'}`}>
            <div className={`relative flex-shrink-0 w-16 h-16 flex items-center justify-center rounded-lg ${isUnlocked ? 'bg-black/40 text-[var(--accent-teal)]' : 'bg-black/20 text-gray-500'}`}>
               <Icon size={32} />
               {isUnlocked && (
                   <div className="absolute -top-2 -right-2 w-6 h-6 bg-[var(--accent-amber)] rounded-full flex items-center justify-center border-2 border-[var(--bg-deep-forest)]">
                       <CheckCircle size={16} className="text-black" />
                   </div>
               )}
            </div>
            <div className="flex-grow">
                <h3 className={`text-xl font-bold ${isUnlocked ? 'text-white' : 'text-gray-400'}`}>{achievement.title}</h3>
                <p className="text-sm text-gray-400 mb-2">{achievement.description}</p>
                
                {isUnlocked ? (
                    <div className="flex items-center gap-2 text-sm text-gray-400">
                        <span>Unlocked on {new Date(progress.unlockedAt!).toLocaleDateString()}</span>
                    </div>
                ) : (
                    <div className="w-full mt-1">
                        <div className="h-2 bg-black/50 rounded-full overflow-hidden border border-white/20">
                            <div 
                                className="h-full bg-gradient-to-r from-[var(--accent-teal)] to-[var(--accent-amber)] transition-all duration-500 rounded-full"
                                style={{ width: `${progressPercent}%` }}
                            />
                        </div>
                        <div className="text-right text-xs mt-1">{currentProgress} / {achievement.goal}</div>
                    </div>
                )}
            </div>
            <div className={`flex-shrink-0 flex flex-col items-center justify-center w-20 h-20 rounded-lg p-2 ${isUnlocked ? 'bg-black/30' : 'bg-black/20'}`}>
                <Star size={24} className={isUnlocked ? 'text-[var(--accent-amber)] fill-current' : 'text-gray-500'} />
                <span className={`font-bold text-lg ${isUnlocked ? 'text-white' : 'text-gray-500'}`}>{achievement.reward}</span>
                <span className="text-xs text-gray-400">Points</span>
            </div>
        </div>
    );
};

const AchievementsModal: React.FC<AchievementsModalProps> = ({ isOpen, onClose, userProgress }) => {
  if (!isOpen) return null;

  const unlockedCount = userProgress.filter(p => p.unlockedAt).length;

  return (
    <div
      className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="bg-[var(--bg-deep-forest)] rounded-2xl p-6 border-2 border-[var(--accent-teal)] w-full max-w-2xl relative text-white animate-slide-up-fade flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="flex justify-between items-center mb-4 flex-shrink-0 border-b border-[var(--accent-amber)]/20 pb-4">
            <div>
                <h2 className="text-2xl font-bold" style={{ fontFamily: 'var(--font-title)' }}>Achievements</h2>
                <p className="text-gray-400">{unlockedCount} of {allAchievements.length} Unlocked</p>
            </div>
            <button
                onClick={onClose}
                className="p-2 rounded-full hover:bg-[var(--bg-slate-gray)] transition-colors"
                aria-label="Close"
            >
                <X size={24} />
            </button>
        </header>

        <main className="overflow-y-auto flex-grow pr-2 -mr-2 space-y-4">
            {allAchievements.map(ach => (
                <AchievementItem 
                    key={ach.id} 
                    achievement={ach} 
                    progress={userProgress.find(p => p.achievementId === ach.id)} 
                />
            ))}
        </main>
      </div>
    </div>
  );
};

export default AchievementsModal;
