import React from 'react';
import { X } from 'lucide-react';

interface RarityInfoModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const rarityTiers = [
  { name: 'Common', color: 'bg-stone-600 text-stone-100', description: 'Often spotted in their natural habitats. The backbone of every collection!' },
  { name: 'Uncommon', color: 'bg-teal-700 text-teal-100', description: 'A bit harder to find, these animals are a welcome sight for any explorer.' },
  { name: 'Rare', color: 'bg-sky-700 text-sky-100', description: 'Elusive and sought-after. A truly special discovery for a dedicated adventurer.' },
  { name: 'Legendary', color: 'bg-gradient-to-br from-amber-400 to-orange-500 text-white', description: 'Creatures of myth and legend. Finding one is a once-in-a-lifetime achievement.' },
];

const RarityInfoModal: React.FC<RarityInfoModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="bg-[var(--bg-deep-forest)] rounded-2xl p-6 border-2 border-[var(--accent-teal)] w-full max-w-md relative text-white animate-slide-up-fade flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="flex justify-between items-center pb-4 mb-4 border-b border-[var(--accent-amber)]/20 flex-shrink-0">
            <h2 className="text-2xl font-bold" style={{ fontFamily: 'var(--font-title)' }}>Rarity Guide</h2>
            <button
                onClick={onClose}
                className="p-2 rounded-full hover:bg-[var(--bg-slate-gray)] transition-colors"
                aria-label="Close"
            >
                <X size={24} />
            </button>
        </header>

        <main className="overflow-y-auto flex-grow pr-2 -mr-2 space-y-4">
          {rarityTiers.map(tier => (
            <div key={tier.name} className="flex items-start gap-4">
              <div className="flex-shrink-0 mt-1">
                <span className={`px-3 py-1 text-sm font-semibold rounded-full border border-black/20 shadow-md ${tier.color}`}>
                  {tier.name}
                </span>
              </div>
              <p className="text-gray-300">{tier.description}</p>
            </div>
          ))}
        </main>
      </div>
    </div>
  );
};

export default RarityInfoModal;
