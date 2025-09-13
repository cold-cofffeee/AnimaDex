

import React from 'react';
import { Camera, Plus, Image, ClipboardList } from 'lucide-react';
import type { AnimalInfo } from '../types';

interface HomeScreenProps {
  onStartCamera: () => void;
  onUploadClick: () => void;
  equippedAnimals: AnimalInfo[];
  onOpenEquipModal: () => void;
  maxEquipped: number;
  onOpenQuestsModal: () => void;
  hasUnclaimedQuests: boolean;
}

const HomeScreen: React.FC<HomeScreenProps> = ({ onStartCamera, onUploadClick, equippedAnimals, onOpenEquipModal, maxEquipped, onOpenQuestsModal, hasUnclaimedQuests }) => {
  return (
    <div className="relative w-full h-full flex flex-col justify-between items-center">
      {/* The background is the solid --bg-deep-forest color inherited from the body style */}
      
      <div className="z-10 text-center pt-8 sm:pt-16">
        <h1 className="text-5xl sm:text-7xl font-extrabold text-white" style={{ fontFamily: 'var(--font-title)' }}>
          Animadex
        </h1>
        <p className="text-lg sm:text-xl text-gray-300 mt-2">Discover the animal kingdom.</p>
      </div>

      <div className="z-10 flex flex-col items-center gap-8 w-full px-4">
        {/* Animal Snaps */}
        <div className="w-full max-w-lg">
          <p className="text-center text-sm font-semibold uppercase tracking-wider text-[var(--accent-amber)] mb-2">Snaps</p>
          <div className="flex justify-center items-center gap-2 sm:gap-4 p-2 bg-black/40 rounded-full">
            {Array.from({ length: maxEquipped }).map((_, index) => {
              const animal = equippedAnimals[index];
              if (animal && animal.imageDataUrl) {
                return (
                  <div
                    key={animal.scientificName || `equipped-${index}`}
                    className="w-16 h-16 sm:w-20 sm:h-20 bg-black/40 rounded-full border-2 border-[var(--accent-teal)] p-1 shadow-lg shadow-[var(--accent-teal)]/50"
                    aria-label={`Snapped: ${animal.animalName}`}
                  >
                    <img src={animal.imageDataUrl} alt={animal.animalName || 'animal'} className="w-full h-full object-cover rounded-full" />
                  </div>
                )
              } else {
                return (
                  <button
                    key={`empty-${index}`}
                    onClick={onOpenEquipModal}
                    className="w-16 h-16 sm:w-20 sm:h-20 bg-black/40 rounded-full border-2 border-dashed border-gray-500 flex items-center justify-center hover:border-solid hover:border-[var(--accent-amber)] transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-transparent focus:ring-[var(--accent-amber)]"
                    aria-label='Add animal to Snaps'
                  >
                    <Plus size={32} className="text-gray-400" />
                  </button>
                )
              }
            })}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-center gap-2 sm:gap-4">
           <button 
            onClick={onOpenQuestsModal}
            className="relative flex items-center justify-center w-14 h-14 sm:w-16 sm:h-16 bg-[var(--bg-slate-gray)]/80 text-white rounded-full transition-transform hover:scale-105 shadow-lg focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-transparent focus:ring-[var(--accent-amber)]"
            aria-label="Open daily quests"
          >
            <ClipboardList size={28} />
            {hasUnclaimedQuests && (
                <div className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full border-2 border-[var(--bg-deep-forest)] animate-pulse"></div>
            )}
          </button>
          <button 
            onClick={onStartCamera} 
            className="flex items-center gap-3 bg-[var(--accent-amber)] text-black font-bold py-4 px-6 sm:px-10 rounded-full transition-transform hover:scale-105 shadow-lg shadow-[var(--accent-amber)]/30 animate-pulse-slow text-lg"
            aria-label="Start Scanning for animals"
          >
            <Camera size={24} />
            Start Scanning
          </button>
          <button 
            onClick={onUploadClick}
            className="flex items-center justify-center w-14 h-14 sm:w-16 sm:h-16 bg-[var(--bg-slate-gray)]/80 text-white rounded-full transition-transform hover:scale-105 shadow-lg focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-transparent focus:ring-[var(--accent-amber)]"
            aria-label="Upload an image from gallery"
          >
            <Image size={28} />
          </button>
        </div>
      </div>

      <div className="z-10 text-center mb-4">
        {/* Can add some footer text if needed */}
      </div>
    </div>
  );
};

export default HomeScreen;