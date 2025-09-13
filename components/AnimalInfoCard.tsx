import React, { useState } from 'react';
import type { AnimalInfo } from '../types';
import { Leaf, Utensils, ShieldCheck, HeartPulse, Users, Lightbulb, Star, PlusCircle, CheckCircle, Weight, Ruler, AlertTriangle, RefreshCw, Info, Heart, ShieldAlert, BrainCircuit, MessageSquare } from 'lucide-react';
import { mediumImpact } from '../services/haptics';

interface AnimalInfoCardProps {
  data: AnimalInfo;
  onAddToBag: (animal: AnimalInfo) => void;
  isInBag: boolean;
  onRecheck: () => void;
  identificationSource: 'camera' | 'upload' | null;
  onStartChat: (animal: AnimalInfo) => void;
}

type Tab = 'details' | 'facts' | 'conservation';

const InfoRow: React.FC<{ icon: React.ReactNode; label: string; value?: string }> = ({ icon, label, value }) => (
    value ? (
      <div className="flex items-start space-x-3">
        <div className="text-[var(--accent-teal)] mt-1 flex-shrink-0">{icon}</div>
        <div>
          <p className="font-semibold text-[var(--text-secondary)]">{label}</p>
          <p className="text-[var(--text-primary)]">{value}</p>
        </div>
      </div>
    ) : null
);

const TabButton: React.FC<{
  label: string;
  isActive: boolean;
  onClick: () => void;
}> = ({ label, isActive, onClick }) => {
  return (
    <button
      onClick={onClick}
      role="tab"
      aria-selected={isActive}
      className={`px-1 pb-2 font-semibold transition-colors duration-200 border-b-2 focus:outline-none focus:text-[var(--accent-amber)] ${
        isActive
          ? 'text-[var(--accent-amber)] border-[var(--accent-amber)]'
          : 'text-[var(--text-secondary)] border-transparent hover:text-[var(--text-primary)]'
      }`}
    >
      {label}
    </button>
  );
};


const AnimalInfoCard: React.FC<AnimalInfoCardProps> = ({ data, onAddToBag, isInBag, onRecheck, identificationSource, onStartChat }) => {
  const [activeTab, setActiveTab] = useState<Tab>('details');

  if (!data.isAnimalFound) {
    return (
      <div className="bg-orange-900/50 border border-orange-700 text-orange-200 p-6 rounded-lg text-center">
        <h2 className="text-xl font-bold mb-2">IDENTIFICATION FAILED</h2>
        <p>{data.description || "Could not identify an animal in the photo. Please try a clearer image or a different photo."}</p>
      </div>
    );
  }

  const rarityColorClasses: { [key: string]: string } = {
    Common: 'bg-stone-600 text-stone-100',
    Uncommon: 'bg-teal-700 text-teal-100',
    Rare: 'bg-sky-700 text-sky-100',
    Legendary: 'bg-gradient-to-br from-amber-400 to-orange-500 text-white font-bold',
  };

  const hasFunFacts = data.funFacts && data.funFacts.length > 0;
  const hasConservationTips = data.conservationTips && data.conservationTips.length > 0;

  return (
    <div className="space-y-5">
      {/* HEADER */}
      <div className="flex justify-between items-start gap-4">
        <div className="flex-grow">
          <h2 className="text-3xl sm:text-4xl font-bold text-[var(--accent-ivory)] break-words" style={{fontFamily: 'var(--font-title)'}}>{data.animalName}</h2>
          {data.scientificName && <p className="text-base sm:text-lg italic text-[var(--text-secondary)]">{data.scientificName}</p>}
        </div>

        <div className="flex flex-col items-end gap-2 flex-shrink-0">
            <div className="flex items-center gap-2">
                <button
                    onClick={() => onStartChat(data)}
                    aria-label="Chat with this animal"
                    title="Chat with me!"
                    className="p-3 rounded-full bg-[var(--bg-steel-gray)] hover:bg-gray-600 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[var(--bg-slate-gray)] focus:ring-[var(--accent-amber)]"
                >
                    <MessageSquare size={24} />
                </button>
            </div>
            
            {(data.rarity || data.points !== undefined) && (
              <div className="flex flex-col items-end gap-1">
                 {data.rarity && (
                    <span className={`px-3 py-1 text-sm font-semibold rounded-full border border-black/20 shadow-md ${rarityColorClasses[data.rarity] || 'bg-gray-500'}`}>
                        {data.rarity}
                    </span>
                 )}
                 {data.points !== undefined && (
                    <div className="flex items-center gap-1 text-[var(--accent-amber)] font-bold text-lg">
                        <Star size={20} className="fill-current" />
                        <span>+{data.points}</span>
                    </div>
                 )}
              </div>
            )}
        </div>
      </div>

      {/* DESCRIPTION */}
      {data.description && <p className="text-left text-[var(--text-primary)]">{data.description}</p>}
      
      {/* EXTINCTION INFO */}
      {data.extinctionDetails && (
        <div className="my-4 p-3 bg-red-900/40 border border-red-700 rounded-lg flex items-center gap-3 text-red-200">
            <AlertTriangle size={24} className="flex-shrink-0" />
            <div>
                <p className="font-bold">Extinction Status</p>
                <p>{data.extinctionDetails}</p>
            </div>
        </div>
      )}

      {/* GALLERY UPLOAD INFO */}
      {identificationSource === 'upload' && !data.extinctionDetails && (
        <div className="my-4 p-3 bg-sky-900/40 border border-sky-700 rounded-lg flex items-center gap-3 text-sky-200">
            <Info size={24} className="flex-shrink-0" />
            <div>
                <p className="font-bold">Gallery Upload</p>
                <p>Points are only awarded for live camera scans.</p>
            </div>
        </div>
      )}


      {/* ADD TO BAG & RECHECK BUTTONS */}
      <div className="py-2 flex items-center gap-2">
        {isInBag ? (
          <button disabled className="w-full flex items-center justify-center gap-2 bg-gray-700 text-gray-400 font-bold py-3 px-4 rounded-lg cursor-not-allowed">
            <CheckCircle size={20} />
            In your Animadex
          </button>
        ) : (
          <button 
            onClick={() => {
              mediumImpact();
              onAddToBag(data);
            }}
            className="w-full flex items-center justify-center gap-2 bg-[var(--accent-amber)] hover:bg-amber-500 text-black font-bold py-3 px-4 rounded-lg transition-colors focus:outline-none focus:bg-amber-600 shadow-lg shadow-[var(--accent-amber)]/30">
            <PlusCircle size={20} />
            Add to Bag
          </button>
        )}
        <button
          onClick={onRecheck}
          title="Re-check Info"
          aria-label="Re-check animal information"
          className="flex-shrink-0 p-3 rounded-lg bg-[var(--bg-steel-gray)] hover:bg-gray-600 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[var(--bg-slate-gray)] focus:ring-[var(--accent-amber)]"
        >
          <RefreshCw size={20} />
        </button>
      </div>
      
      {/* TAB NAVIGATION */}
      <div className="border-b border-[var(--accent-amber)]/20 flex space-x-6" role="tablist">
        <TabButton label="Details" isActive={activeTab === 'details'} onClick={() => setActiveTab('details')} />
        {hasFunFacts && <TabButton label="Fun Facts" isActive={activeTab === 'facts'} onClick={() => setActiveTab('facts')} />}
        {hasConservationTips && <TabButton label="Conservation" isActive={activeTab === 'conservation'} onClick={() => setActiveTab('conservation')} />}
      </div>
      
      {/* TAB CONTENT */}
      <div className="pt-4 min-h-[150px]">
        {activeTab === 'details' && (
          <div role="tabpanel" className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fade-in">
            <InfoRow icon={<Leaf size={20} />} label="Habitat" value={data.habitat} />
            <InfoRow icon={<Utensils size={20} />} label="Diet" value={data.diet} />
            <InfoRow icon={<HeartPulse size={20} />} label="Lifespan" value={data.lifespan} />
            <InfoRow icon={<ShieldCheck size={20} />} label="Conservation Status" value={data.conservationStatus} />
            <InfoRow icon={<BrainCircuit size={20} />} label="Behavior" value={data.behavior} />
            <InfoRow icon={<Weight size={20} />} label="Average Weight" value={data.averageWeight} />
            <InfoRow icon={<Ruler size={20} />} label="Average Height" value={data.averageHeight} />
            <InfoRow icon={<Users size={20} />} label="Social Structure" value={data.socialStructure} />
            <InfoRow icon={<Heart size={20} />} label="Mating Habits" value={data.matingHabits} />
            <InfoRow icon={<ShieldAlert size={20} />} label="Predators" value={data.predators} />
          </div>
        )}
        
        {activeTab === 'facts' && hasFunFacts && (
          <div role="tabpanel" className="animate-fade-in">
            <ul className="list-disc list-inside space-y-2 text-[var(--text-primary)] pl-2">
              {data.funFacts.map((fact, index) => (
                <li key={index}>{fact}</li>
              ))}
            </ul>
          </div>
        )}

        {activeTab === 'conservation' && hasConservationTips && (
          <div role="tabpanel" className="space-y-4 animate-fade-in">
             <div>
              <p className="font-semibold text-[var(--text-secondary)] flex items-center gap-2 mb-2"><Lightbulb size={18} className="text-[var(--accent-teal)]"/> How you can help</p>
              <ul className="list-disc list-inside space-y-2 text-[var(--text-primary)] pl-2">
                {data.conservationTips.map((tip, index) => (
                  <li key={index}>{tip}</li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AnimalInfoCard;