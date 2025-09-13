import React from 'react';
import type { AnimalInfo } from '../types';
import { X, Sprout } from 'lucide-react';

interface EquipModalProps {
  isOpen: boolean;
  onClose: () => void;
  onEquip: (animal: AnimalInfo) => void;
  bag: AnimalInfo[];
  equippedAnimals: AnimalInfo[];
}

const EquipModal: React.FC<EquipModalProps> = ({ isOpen, onClose, onEquip, bag, equippedAnimals }) => {
  if (!isOpen) {
    return null;
  }

  const equippedScientificNames = new Set(equippedAnimals.map(a => a.scientificName));
  const availableToEquip = bag.filter(animal => 
    !equippedScientificNames.has(animal.scientificName) && animal.identificationSource !== 'upload'
  );

  return (
    <div
      className="fixed inset-0 bg-black/70 backdrop-blur-sm z-40 flex items-center justify-center p-4 animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="bg-[var(--bg-deep-forest)] rounded-2xl p-6 border-2 border-[var(--accent-teal)] w-full max-w-lg relative text-white animate-slide-up-fade flex flex-col max-h-[80vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="flex justify-between items-center mb-4 flex-shrink-0">
            <h2 className="text-2xl font-bold" style={{ fontFamily: 'var(--font-title)' }}>Equip from Bag</h2>
            <button
                onClick={onClose}
                className="p-2 rounded-full hover:bg-[var(--bg-slate-gray)] transition-colors"
                aria-label="Close"
            >
                <X size={24} />
            </button>
        </header>

        <main className="overflow-y-auto flex-grow pr-2 -mr-2">
          {availableToEquip.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center text-gray-400 py-10">
              <Sprout size={48} className="mb-4 text-[var(--accent-teal)]" />
              <h3 className="text-xl font-bold text-white mb-2">Nothing to Equip</h3>
              <p>Only animals found with the camera can be added to Snaps.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {availableToEquip.map((animal) => (
                <button
                  key={animal.scientificName}
                  onClick={() => onEquip(animal)}
                  className="group relative aspect-square bg-[var(--bg-slate-gray)] rounded-lg overflow-hidden border-2 border-transparent hover:border-[var(--accent-amber)] transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[var(--bg-deep-forest)] focus:ring-[var(--accent-amber)]"
                  aria-label={`Equip ${animal.animalName}`}
                >
                  {animal.imageDataUrl ? (
                    <img src={animal.imageDataUrl} alt={animal.animalName || ''} className="w-full h-full object-cover transition-transform group-hover:scale-110" />
                  ) : (
                    <div className="w-full h-full bg-black/30 flex items-center justify-center">
                        <span className="text-4xl">🐾</span>
                    </div>
                  )}
                  <div className="absolute bottom-0 left-0 right-0 p-2 bg-gradient-to-t from-black/80 to-transparent">
                    <p className="text-white text-sm font-bold truncate">{animal.animalName}</p>
                    <div className="flex items-center text-xs text-gray-300">
                        <span className="font-bold mr-1">CP</span>
                        <span>{animal.points || 0}</span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default EquipModal;
