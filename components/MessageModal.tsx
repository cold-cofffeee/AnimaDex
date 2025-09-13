
import React from 'react';
import type { InboxMessage } from '../types';
import { X, Trash2, Gift } from 'lucide-react';
import { mediumImpact, errorNotification } from '../services/haptics';

interface MessageModalProps {
  message: InboxMessage;
  onClose: () => void;
  onDelete: (messageId: string) => void;
  onClaimReward: (messageId: string) => Promise<void>;
}

const MessageModal: React.FC<MessageModalProps> = ({ message, onClose, onDelete, onClaimReward }) => {
  const handleDelete = () => {
    errorNotification(); // Haptic for destructive action
    onDelete(message.id);
    onClose();
  };

  const handleClaim = async () => {
    mediumImpact();
    await onClaimReward(message.id);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 bg-black/70 backdrop-blur-sm z-40 flex items-center justify-center p-4 animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="bg-[var(--bg-deep-forest)] rounded-2xl p-6 border-2 border-[var(--accent-teal)] w-full max-w-md relative text-white animate-slide-up-fade flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="flex justify-between items-center pb-4 mb-4 border-b border-[var(--accent-amber)]/20 flex-shrink-0">
          <h2 className="text-xl font-bold" style={{ fontFamily: 'var(--font-title)' }}>
            {message.title}
          </h2>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-[var(--bg-slate-gray)] transition-colors"
            aria-label="Close"
          >
            <X size={24} />
          </button>
        </header>

        <main className="overflow-y-auto flex-grow pr-2 -mr-2 space-y-4">
          <p className="text-gray-300 whitespace-pre-wrap">{message.body}</p>
        </main>

        <footer className="pt-4 flex-shrink-0 flex flex-col sm:flex-row gap-2">
            {message.type === 'reward' && message.rewardPoints && (
                <button
                    onClick={handleClaim}
                    className="w-full flex items-center justify-center gap-2 bg-[var(--accent-amber)] hover:bg-amber-500 text-black font-bold py-2 px-4 rounded-lg transition-colors focus:outline-none focus:bg-amber-600"
                >
                    <Gift size={18} />
                    Claim Reward (+{message.rewardPoints} Points)
                </button>
            )}
             <button
                onClick={handleDelete}
                className="w-full flex items-center justify-center gap-2 bg-red-900 hover:bg-red-800 text-red-100 font-bold py-2 px-4 rounded-lg transition-colors focus:outline-none focus:bg-red-800 sm:w-auto"
            >
                <Trash2 size={18} />
                Delete
            </button>
        </footer>
      </div>
    </div>
  );
};

export default MessageModal;
