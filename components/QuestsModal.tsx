
import React from 'react';
import type { DailyQuest, UserQuestProgress } from '../types';
import { X, Gift, Star, CheckCircle } from 'lucide-react';
import { successNotification } from '../services/haptics';

interface QuestsModalProps {
  isOpen: boolean;
  onClose: () => void;
  quests: DailyQuest[];
  questProgress: UserQuestProgress[];
  onClaim: (questId: string) => Promise<void>;
}

const QuestItem: React.FC<{ quest: DailyQuest; progress: UserQuestProgress; onClaim: (questId: string) => void; }> = ({ quest, progress, onClaim }) => {
    const isComplete = progress.isCompleted;
    const isClaimed = progress.isClaimed;
    const progressPercent = Math.min(100, (progress.progress / quest.goal) * 100);

    return (
        <div className="bg-[var(--bg-slate-gray)] p-4 rounded-lg flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div className="flex-shrink-0 w-12 h-12 bg-black/30 rounded-lg flex items-center justify-center text-[var(--accent-teal)]">
                <Gift size={28} />
            </div>
            <div className="flex-grow w-full">
                <h3 className="font-bold text-lg text-white">{quest.title}</h3>
                <p className="text-sm text-gray-300 mb-2">{quest.description}</p>
                <div className="h-2.5 w-full bg-black/50 rounded-full overflow-hidden border border-white/20">
                    <div 
                        className="h-full bg-gradient-to-r from-[var(--accent-teal)] to-[var(--accent-amber)] transition-all duration-500 rounded-full"
                        style={{ width: `${progressPercent}%` }}
                    />
                </div>
                <p className="text-xs text-right text-gray-400 mt-1">{progress.progress} / {quest.goal}</p>
            </div>
            <div className="w-full sm:w-auto flex-shrink-0">
                {isClaimed ? (
                     <button
                        disabled
                        className="w-full sm:w-32 flex items-center justify-center gap-2 bg-gray-600 text-gray-400 font-bold py-2 px-4 rounded-lg cursor-not-allowed"
                    >
                        <CheckCircle size={18} /> Claimed
                    </button>
                ) : isComplete ? (
                    <button
                        onClick={async () => {
                            successNotification();
                            await onClaim(quest.id);
                        }}
                        className="w-full sm:w-32 flex items-center justify-center gap-2 bg-[var(--accent-amber)] hover:bg-amber-500 text-black font-bold py-2 px-4 rounded-lg transition-colors shadow-lg shadow-[var(--accent-amber)]/20"
                    >
                        <Star size={18} /> Claim
                    </button>
                ) : (
                    <div className="w-full sm:w-32 text-center bg-black/40 text-white font-bold py-2 px-4 rounded-lg flex items-center justify-center gap-2">
                        <Star size={18} className="text-[var(--accent-amber)]" />
                        <span>{quest.reward}</span>
                    </div>
                )}
            </div>
        </div>
    );
};


const QuestsModal: React.FC<QuestsModalProps> = ({ isOpen, onClose, quests, questProgress, onClaim }) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="bg-[var(--bg-deep-forest)] rounded-2xl p-6 border-2 border-[var(--accent-teal)] w-full max-w-lg relative text-white animate-slide-up-fade flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="flex justify-between items-center pb-4 mb-4 border-b border-[var(--accent-amber)]/20 flex-shrink-0">
            <h2 className="text-2xl font-bold" style={{ fontFamily: 'var(--font-title)' }}>Daily Quests</h2>
            <button
                onClick={onClose}
                className="p-2 rounded-full hover:bg-[var(--bg-slate-gray)] transition-colors"
                aria-label="Close"
            >
                <X size={24} />
            </button>
        </header>

        <main className="overflow-y-auto flex-grow pr-2 -mr-2 space-y-4">
            {quests.map(quest => {
                const progress = questProgress.find(p => p.questId === quest.id);
                if (!progress) return null;
                return (
                    <QuestItem key={quest.id} quest={quest} progress={progress} onClaim={onClaim} />
                );
            })}
        </main>
      </div>
    </div>
  );
};

export default QuestsModal;
