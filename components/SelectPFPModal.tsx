
import React from 'react';
import type { AnimalInfo } from '../types';
import { X, Sprout, CheckCircle } from 'lucide-react';
import { lightImpact } from '../services/haptics';

interface SelectPFPModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (animal: AnimalInfo) => void;
  bag: AnimalInfo[];
  currentPfpName?: string;
}

const SelectPFPModal: React.FC<SelectPFPModalProps> = ({ isOpen, onClose, onSelect, bag, currentPfpName }) => {
  if (!isOpen) {
    return null;
  }

  const availableForPfp = bag.filter(animal => 
    animal.identificationSource === 'camera'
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
            <h2 className="text-2xl font-bold" style={{ fontFamily: 'var(--font-title)' }}>Choose Your Avatar</h2>
            <button
                onClick={onClose}
                className="p-2 rounded-full hover:bg-[var(--bg-slate-gray)] transition-colors"
                aria-label="Close"
            >
                <X size={24} />
            </button>
        </header>

        <main className="overflow-y-auto flex-grow pr-2 -mr-2">
          {availableForPfp.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center text-gray-400 py-10">
              <Sprout size={48} className="mb-4 text-[var(--accent-teal)]" />
              <h3 className="text-xl font-bold text-white mb-2">No Avatars Available</h3>
              <p>Only animals found with the camera can be used as an avatar.</p>
            </div>
          ) : (
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-4">
              {availableForPfp.map((animal) => {
                const isSelected = animal.scientificName === currentPfpName;
                return (
                    <button
                        key={animal.scientificName}
                        onClick={() => {
                            lightImpact();
                            onSelect(animal);
                        }}
                        className="group relative aspect-square bg-[var(--bg-slate-gray)] rounded-full overflow-hidden border-2 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[var(--bg-deep-forest)] focus:ring-[var(--accent-amber)]"
                        style={{
                            borderColor: isSelected ? 'var(--accent-amber)' : 'transparent',
                            boxShadow: isSelected ? '0 0 15px var(--accent-amber)' : 'none',
                        }}
                        aria-label={`Set ${animal.animalName} as avatar`}
                    >
                        {animal.imageDataUrl ? (
                            <img src={animal.imageDataUrl} alt={animal.animalName || ''} className="w-full h-full object-cover transition-transform group-hover:scale-110" />
                        ) : (
                            <div className="w-full h-full bg-black/30 flex items-center justify-center">
                                <span className="text-4xl">🐾</span>
                            </div>
                        )}
                        {isSelected && (
                            <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                                <CheckCircle size={32} className="text-[var(--accent-amber)]"/>
                            </div>
                        )}
                        <div className="absolute bottom-0 left-0 right-0 p-1 bg-gradient-to-t from-black/80 to-transparent text-center">
                            <p className="text-white text-xs font-bold truncate">{animal.animalName}</p>
                        </div>
                    </button>
                )
              })}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default SelectPFPModal;
