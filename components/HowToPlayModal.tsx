import React, { useState } from 'react';
import { X, Camera, PlusCircle, Heart } from 'lucide-react';

interface GuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const InfoStep: React.FC<{ icon: React.ReactNode; title: string; description: string }> = ({ icon, title, description }) => (
    <div className="flex items-start gap-4">
        <div className="flex-shrink-0 w-12 h-12 bg-[var(--bg-slate-gray)] rounded-lg flex items-center justify-center text-[var(--accent-teal)]">
            {icon}
        </div>
        <div>
            <h3 className="font-bold text-lg text-white">{title}</h3>
            <p className="text-gray-300">{description}</p>
        </div>
    </div>
);

const rarityTiers = [
  { name: 'Common', color: 'bg-stone-600 text-stone-100', description: 'Often spotted in their natural habitats. The backbone of every collection!' },
  { name: 'Uncommon', color: 'bg-teal-700 text-teal-100', description: 'A bit harder to find, these animals are a welcome sight for any explorer.' },
  { name: 'Rare', color: 'bg-sky-700 text-sky-100', description: 'Elusive and sought-after. A truly special discovery for a dedicated adventurer.' },
  { name: 'Legendary', color: 'bg-gradient-to-br from-amber-400 to-orange-500 text-white', description: 'Creatures of myth and legend. Finding one is a once-in-a-lifetime achievement.' },
];

const GuideModal: React.FC<GuideModalProps> = ({ isOpen, onClose }) => {
  const [selectedRarity, setSelectedRarity] = useState<string | null>(null);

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
            <h2 className="text-2xl font-bold" style={{ fontFamily: 'var(--font-title)' }}>Guide</h2>
            <button
                onClick={onClose}
                className="p-2 rounded-full hover:bg-[var(--bg-slate-gray)] transition-colors"
                aria-label="Close"
            >
                <X size={24} />
            </button>
        </header>

        <main className="overflow-y-auto flex-grow pr-2 -mr-2 space-y-6">
            <div>
                <h3 className="text-xl font-bold text-[var(--accent-amber)] mb-4">How to Play</h3>
                <div className="space-y-6">
                    <InfoStep 
                        icon={<Camera size={28} />}
                        title="1. Scan Animals"
                        description="Use your camera to scan real-world animals. Our AI will identify them and provide fascinating details."
                    />
                    <InfoStep 
                        icon={<PlusCircle size={28} />}
                        title="2. Build Your Collection"
                        description="Identified animals are added to your Bag. Each discovery earns you points based on its rarity."
                    />
                    <InfoStep 
                        icon={<Heart size={28} />}
                        title="3. Set Your Snaps"
                        description="Equip your favorite camera-scanned animals to your Snaps. They'll appear on your home screen for everyone to see!"
                    />
                </div>
            </div>

            <div className="border-t border-[var(--accent-amber)]/20 pt-6">
                <h3 className="text-xl font-bold text-[var(--accent-amber)] mb-4">Rarity Guide</h3>
                <p className="text-gray-300 mb-4">Tap a rarity to learn more about it.</p>
                <div className="flex flex-wrap gap-2 mb-4">
                    {rarityTiers.map(tier => (
                        <button 
                            key={tier.name}
                            onClick={() => setSelectedRarity(tier.name === selectedRarity ? null : tier.name)}
                            className={`px-3 py-1 text-sm font-semibold rounded-full border border-black/20 shadow-md transition-all duration-200 ${tier.color} ${selectedRarity === tier.name ? 'ring-2 ring-offset-2 ring-offset-[var(--bg-deep-forest)] ring-white' : ''}`}
                        >
                            {tier.name}
                        </button>
                    ))}
                </div>
                {selectedRarity && (
                    <div className="p-4 bg-[var(--bg-slate-gray)]/70 rounded-lg border border-[var(--bg-steel-gray)] animate-fade-in">
                        <p className="text-gray-200">{rarityTiers.find(t => t.name === selectedRarity)?.description}</p>
                    </div>
                )}
            </div>
        </main>
      </div>
    </div>
  );
};

export default GuideModal;