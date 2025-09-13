
import React, { useState } from 'react';
import type { AnimalInfo, AnimalType } from '../types';
import { Star, Sprout, X, Heart, XCircle, Mountain, Bird, Waves, Turtle, Info, Trash2, Leaf, Utensils, HeartPulse, ShieldCheck, Users, Weight, Ruler, Search, BrainCircuit, ShieldAlert } from 'lucide-react';
import { lightImpact, mediumImpact, errorNotification } from '../services/haptics';

interface BagScreenProps {
  bag: AnimalInfo[];
  equippedAnimals: AnimalInfo[];
  onToggleEquip: (animal: AnimalInfo) => void;
  onRemoveFromBag: (animal: AnimalInfo) => Promise<void>;
  maxEquipped: number;
}

const InfoRow: React.FC<{ icon: React.ReactNode; label: string; value?: string }> = ({ icon, label, value }) => (
    value ? (
      <div className="flex items-start space-x-3 text-sm">
        <div className="text-[var(--accent-teal)] mt-1 flex-shrink-0">{icon}</div>
        <div>
          <p className="font-semibold text-[var(--text-secondary)]">{label}</p>
          <p className="text-[var(--text-primary)]">{value}</p>
        </div>
      </div>
    ) : null
);

const TypeIcon: React.FC<{ type: AnimalType | undefined }> = ({ type }) => {
    if (!type) return null;

    let icon: React.ReactNode;
    let style = '';
    let title = type;

    switch (type) {
        case 'Land':
            icon = <Mountain size={14} />;
            style = 'bg-amber-600 text-amber-100 border-amber-800';
            break;
        case 'Air':
            icon = <Bird size={14} />;
            style = 'bg-sky-400 text-sky-100 border-sky-600';
            break;
        case 'Water':
            icon = <Waves size={14} />;
            style = 'bg-blue-500 text-blue-100 border-blue-700';
            break;
        case 'Amphibious':
            icon = <Turtle size={14} />;
            style = 'bg-teal-500 text-teal-100 border-teal-700';
            break;
        default:
            return null;
    }

    return (
        <div 
            title={title}
            className={`absolute top-2 right-2 w-6 h-6 rounded-full flex items-center justify-center border-2 shadow-md ${style} z-10`}
        >
            {icon}
        </div>
    );
};


const BagScreen: React.FC<BagScreenProps> = ({ bag, equippedAnimals, onToggleEquip, onRemoveFromBag, maxEquipped }) => {
  const MAX_CAPACITY = 50;
  const [selectedAnimal, setSelectedAnimal] = useState<AnimalInfo | null>(null);
  const [isSearchVisible, setIsSearchVisible] = useState(false);
  const [showMoreInfo, setShowMoreInfo] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const snappableCount = bag.filter(animal => animal.identificationSource === 'camera').length;
  
  const filteredBag = bag.filter(animal => 
    animal.animalName?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const rarityColorClasses: { [key: string]: string } = {
    Common: 'bg-stone-600 text-stone-100',
    Uncommon: 'bg-teal-700 text-teal-100',
    Rare: 'bg-sky-700 text-sky-100',
    Legendary: 'bg-gradient-to-br from-amber-400 to-orange-500 text-white font-bold',
  };
  
  const rarityBorderClasses: { [key: string]: string } = {
    Common: 'border-stone-500',
    Uncommon: 'border-teal-500',
    Rare: 'border-sky-500',
    Legendary: 'border-amber-500',
  };

  const handleRemove = async () => {
    if (selectedAnimal) {
        errorNotification(); // Haptic for destructive action
        await onRemoveFromBag(selectedAnimal);
        setSelectedAnimal(null);
    }
  };

  return (
    <>
    <div className="w-full h-full bg-transparent z-10 flex flex-col">
      <header className="p-4 border-b border-[var(--accent-amber)]/30 flex-shrink-0">
        <div className="flex items-center justify-between gap-4">
            {/* Left side: Title or Search Bar */}
            <div className="flex items-center gap-2 flex-grow min-w-0">
                {!isSearchVisible ? (
                    <>
                        <h1 className="text-2xl" style={{ fontFamily: 'var(--font-title)' }}>
                            Bag
                        </h1>
                        <div className="flex-grow" /> {/* Spacer */}
                        <button 
                            onClick={() => setIsSearchVisible(true)} 
                            aria-label="Search bag"
                            className="p-1 text-gray-400 hover:text-white transition-colors"
                        >
                            <Search size={24} />
                        </button>
                    </>
                ) : (
                    <div className="relative w-full">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={20} />
                        <input 
                            type="text"
                            placeholder="Search animals..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full bg-[var(--bg-slate-gray)] border-2 border-[var(--bg-steel-gray)] rounded-lg py-2 pl-10 pr-10 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[var(--accent-amber)]"
                            autoFocus
                        />
                        <button
                            onClick={() => {
                                setIsSearchVisible(false);
                                setSearchQuery('');
                            }}
                            className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-white"
                            aria-label="Close search"
                        >
                            <X size={20} />
                        </button>
                    </div>
                )}
            </div>

            {/* Right Side: Counts */}
            <div className="flex items-center gap-1 bg-[var(--bg-slate-gray)] p-1 rounded-lg text-center flex-shrink-0">
                <div className="px-3 py-1">
                    <span className="text-xs text-gray-400 uppercase tracking-wider">Bag</span>
                    <p className="font-bold text-white text-base">{bag.length} / {MAX_CAPACITY}</p>
                </div>
                <div className="w-px h-8 bg-gray-600 self-center"></div>
                <div className="px-3 py-1" title="Animals found via camera scan can be added to your Snaps.">
                    <span className="text-xs text-gray-400 uppercase tracking-wider">Snaps</span>
                    <p className="font-bold text-white text-base flex items-center justify-center gap-2">
                        <Heart size={16} className="text-[var(--accent-amber)]" />
                        {snappableCount}
                    </p>
                </div>
            </div>
        </div>
      </header>

      <main className="flex-grow overflow-y-auto p-4 sm:p-6">
        {filteredBag.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center text-gray-400">
            <Sprout size={64} className="mb-4 text-[var(--accent-teal)]" />
            <h2 className="text-2xl font-bold text-white mb-2">{searchQuery ? 'No Results Found' : 'Your Bag is Empty'}</h2>
            <p>{searchQuery ? `No animals match your search.` : 'Start exploring to add animals to your collection!'}</p>
          </div>
        ) : (
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-y-10 gap-x-4">
            {filteredBag.map((animal) => {
              const borderClass = rarityBorderClasses[animal.rarity || 'Common'];
              return (
                <button 
                  key={animal.scientificName} 
                  className="group focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[var(--bg-deep-forest)] focus:ring-[var(--accent-amber)] rounded-full p-1"
                  onClick={() => {
                    lightImpact();
                    setSelectedAnimal(animal);
                    setShowMoreInfo(false);
                  }}
                  aria-label={`View details for ${animal.animalName}`}
                >
                  <div className="relative w-full aspect-square group-hover:-translate-y-1 transition-transform duration-300">
                    {animal.rarity && (
                        <div role="tooltip" className="rarity-tooltip">
                            {animal.rarity}
                        </div>
                    )}
                    {/* The background disc */}
                    <div className={`w-full h-full bg-slate-200 rounded-full border-4 ${borderClass} shadow-lg group-hover:shadow-[0_0_15px_var(--accent-teal)] transition-shadow duration-300`}></div>

                    {/* Container for image and overlays, inset to create border effect */}
                    <div className="absolute inset-[10%] bg-gradient-to-b from-[var(--bg-steel-gray)] to-[var(--bg-slate-gray)] rounded-full overflow-hidden border border-black/20">
                        {animal.imageDataUrl ? (
                            <img src={animal.imageDataUrl} alt={animal.animalName || ''} className="w-full h-full object-cover" />
                        ) : (
                            <div className="w-full h-full bg-black/30 flex items-center justify-center">
                                <span className="text-4xl">🐾</span>
                            </div>
                        )}
                        {/* CP Display Overlay */}
                        <div className="absolute bottom-0 left-0 right-0 z-10 flex items-center justify-center h-[25%] bg-black/60 backdrop-blur-sm">
                          <span className="text-xs font-bold text-gray-300 mr-1">CP</span>
                          <span className="text-sm font-bold text-white">{animal.points || 0}</span>
                        </div>
                    </div>
                    <TypeIcon type={animal.animalType} />
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </main>

      {/* Animal Info Modal */}
      {selectedAnimal && (
        <div
          className="fixed inset-0 bg-black/70 backdrop-blur-sm z-20 flex items-center justify-center p-4"
          onClick={() => setSelectedAnimal(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="bg-[var(--bg-deep-forest)] rounded-2xl p-6 border-2 border-[var(--accent-teal)] w-full max-w-sm relative text-white animate-slide-up-fade flex flex-col max-h-[90vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setShowMoreInfo(s => !s)}
              className="absolute top-2 left-2 p-2 rounded-full hover:bg-[var(--bg-slate-gray)] transition-colors z-10"
              aria-label="Show more info"
            >
              <Info size={20} />
            </button>
            <button
              onClick={() => setSelectedAnimal(null)}
              className="absolute top-2 right-2 p-2 rounded-full hover:bg-[var(--bg-slate-gray)] transition-colors z-10"
              aria-label="Close"
            >
              <X size={20} />
            </button>
            
            {/* Header */}
            <header className="flex-shrink-0 text-center">
              <div className="w-32 h-32 mx-auto mb-4 rounded-full overflow-hidden border-4 border-[var(--accent-teal)]/50 shadow-lg">
                  {selectedAnimal.imageDataUrl && <img src={selectedAnimal.imageDataUrl} alt={selectedAnimal.animalName || ''} className="w-full h-full object-cover" />}
              </div>
              <h2 className="text-3xl font-bold text-[var(--accent-ivory)]" style={{fontFamily: 'var(--font-title)'}}>{selectedAnimal.animalName}</h2>
              {selectedAnimal.scientificName && <p className="text-md italic text-[var(--text-secondary)] mb-4">{selectedAnimal.scientificName}</p>}
              {selectedAnimal.rarity && (
                <div className="mb-4 flex items-center justify-center gap-4">
                  <span className={`px-3 py-1 text-sm font-semibold rounded-full ${rarityColorClasses[selectedAnimal.rarity] || 'bg-gray-500'}`}>
                      {selectedAnimal.rarity}
                  </span>
                  {selectedAnimal.points !== undefined && (
                      <div className="flex items-center gap-1 text-[var(--accent-amber)] font-bold text-lg">
                          <Star size={20} className="fill-current" />
                          <span>{selectedAnimal.points}</span>
                      </div>
                  )}
                </div>
              )}
            </header>

            {/* Main Content (Scrollable) */}
            <main className="flex-grow overflow-y-auto my-4 pr-2 -mr-2">
              {showMoreInfo && (
                  <div className="text-left space-y-4 border-t border-[var(--accent-amber)]/20 pt-4">
                      {selectedAnimal.description && <p className="text-sm italic text-gray-300">{selectedAnimal.description}</p>}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <InfoRow icon={<Leaf size={20} />} label="Habitat" value={selectedAnimal.habitat} />
                          <InfoRow icon={<Utensils size={20} />} label="Diet" value={selectedAnimal.diet} />
                          <InfoRow icon={<HeartPulse size={20} />} label="Lifespan" value={selectedAnimal.lifespan} />
                          <InfoRow icon={<ShieldCheck size={20} />} label="Conservation Status" value={selectedAnimal.conservationStatus} />
                          <InfoRow icon={<BrainCircuit size={20} />} label="Behavior" value={selectedAnimal.behavior} />
                          <InfoRow icon={<Weight size={20} />} label="Average Weight" value={selectedAnimal.averageWeight} />
                          <InfoRow icon={<Ruler size={20} />} label="Average Height" value={selectedAnimal.averageHeight} />
                          <InfoRow icon={<Users size={20} />} label="Social Structure" value={selectedAnimal.socialStructure} />
                          <InfoRow icon={<Heart size={20} />} label="Mating Habits" value={selectedAnimal.matingHabits} />
                          <InfoRow icon={<ShieldAlert size={20} />} label="Predators" value={selectedAnimal.predators} />
                      </div>
                  </div>
              )}
            </main>
            
            {/* Footer */}
            <footer className="pt-4 space-y-2 flex-shrink-0">
                {(() => {
                    if (selectedAnimal.identificationSource === 'upload') {
                      return (
                          <button
                              disabled
                              title="Only animals discovered via live camera scan can be added to your Snaps."
                              className="w-full flex items-center justify-center gap-2 bg-[var(--bg-steel-gray)] text-gray-400 font-bold py-3 px-4 rounded-lg cursor-not-allowed"
                          >
                              <Info size={20} />
                              Snaps Unavailable
                          </button>
                      );
                    }

                    const isEquipped = equippedAnimals.some(a => a.scientificName === selectedAnimal.scientificName);
                    const isShowcaseFull = equippedAnimals.length >= maxEquipped;

                    if (isEquipped) {
                        return (
                            <button
                                onClick={() => { mediumImpact(); onToggleEquip(selectedAnimal); }}
                                className="w-full flex items-center justify-center gap-2 bg-orange-500 hover:bg-orange-600 text-white font-bold py-3 px-4 rounded-lg transition-colors focus:outline-none focus:bg-orange-600"
                            >
                                <XCircle size={20} />
                                Remove from Snaps
                            </button>
                        );
                    } else if (isShowcaseFull) {
                        return (
                            <button
                                disabled
                                className="w-full bg-[var(--bg-steel-gray)] text-gray-400 font-bold py-3 px-4 rounded-lg cursor-not-allowed"
                            >
                                Snaps Full ({maxEquipped}/{maxEquipped})
                            </button>
                        );
                    } else {
                        return (
                            <button
                                onClick={() => { mediumImpact(); onToggleEquip(selectedAnimal); }}
                                className="w-full flex items-center justify-center gap-2 bg-[var(--accent-amber)] hover:bg-amber-500 text-black font-bold py-3 px-4 rounded-lg transition-colors focus:outline-none focus:bg-amber-600"
                            >
                                <Heart size={20} />
                                Add to Snaps
                            </button>
                        );
                    }
                })()}

                 <button
                    onClick={handleRemove}
                    className="w-full flex items-center justify-center gap-2 bg-red-900 hover:bg-red-800 text-red-100 font-bold py-2 px-4 rounded-lg transition-colors focus:outline-none focus:bg-red-800"
                >
                    <Trash2 size={18} />
                    Remove from Bag
                </button>
            </footer>

          </div>
        </div>
      )}
    </div>
    </>
  );
};

export default BagScreen;
