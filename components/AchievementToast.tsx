import React from 'react';
import { Trophy, Star } from 'lucide-react';
import type { Achievement } from '../types';

interface AchievementToastProps {
  achievement: Achievement | null;
  isVisible: boolean;
}

const AchievementToast: React.FC<AchievementToastProps> = ({ achievement, isVisible }) => {
  if (!achievement) return null;

  return (
    <div
      className={`fixed top-5 left-1/2 -translate-x-1/2 z-50 transition-all duration-500 ease-out ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-10 pointer-events-none'}`}
    >
      <div className="flex flex-col items-center gap-2 p-4 rounded-xl bg-[var(--bg-slate-gray)]/90 backdrop-blur-sm border-2 border-[var(--accent-amber)]/70 shadow-2xl shadow-[var(--accent-amber)]/20 w-80">
        <div className="flex items-center gap-2 text-[var(--accent-amber)]">
            <Trophy size={20} />
            <p className="font-bold text-lg text-white">Achievement Unlocked!</p>
        </div>
        <p className="font-semibold text-center text-gray-200">{achievement.title}</p>
        <div className="flex items-center gap-1 text-[var(--accent-amber)] font-bold text-base mt-1">
            <Star size={18} className="fill-current" />
            <span>+{achievement.reward} Points</span>
        </div>
      </div>
    </div>
  );
};

export default AchievementToast;
