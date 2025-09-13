

import React, { useMemo, useState } from 'react';
import { User, Star, PawPrint, Settings, Plus, Camera, Crown, Mountain, Bird, Waves, Turtle, Trophy } from 'lucide-react';
import type { UserProfile, AnimalInfo, AnimalType, UserAchievementProgress } from '../types';
import { getLeagueInfo } from '../data/leagues';
import SelectPFPModal from './SelectPFPModal';
import { lightImpact } from '../services/haptics';
import { achievements } from '../data/achievements';

interface ProfileScreenProps {
    userProfile: UserProfile;
    bag: AnimalInfo[];
    equippedAnimals: AnimalInfo[];
    onUpdateProfile: (updates: Partial<UserProfile>) => Promise<void>;
    onOpenSettings: () => void;
    maxEquipped: number;
    onOpenAchievements: () => void;
    achievementProgress: UserAchievementProgress[];
}

const StatCard: React.FC<{ icon: React.ReactNode; label: string; value: string | number; children?: React.ReactNode; className?: string }> = ({ icon, label, value, children, className = '' }) => (
    <div className={`bg-[var(--bg-slate-gray)] p-4 rounded-lg flex flex-col gap-2 ${className}`}>
        <div className="flex items-center gap-3">
            <div className="text-[var(--accent-teal)]">{icon}</div>
            <div>
                <p className="text-sm text-[var(--text-secondary)]">{label}</p>
                {value && <p className="text-xl font-bold text-white">{value}</p>}
            </div>
        </div>
        {children}
    </div>
);

const TypeBreakdown: React.FC<{ bag: AnimalInfo[] }> = ({ bag }) => {
    const typeCounts = useMemo(() => {
        const counts: Record<AnimalType, number> = { Land: 0, Air: 0, Water: 0, Amphibious: 0 };
        bag.forEach(animal => {
            if (animal.animalType) {
                counts[animal.animalType]++;
            }
        });
        return counts;
    }, [bag]);
    
    const total = bag.length;
    if (total === 0) return null;

    const types: { name: AnimalType, icon: React.ReactNode, color: string }[] = [
        { name: 'Land', icon: <Mountain size={16} />, color: 'bg-amber-600' },
        { name: 'Air', icon: <Bird size={16} />, color: 'bg-sky-400' },
        { name: 'Water', icon: <Waves size={16} />, color: 'bg-blue-500' },
        { name: 'Amphibious', icon: <Turtle size={16} />, color: 'bg-teal-500' },
    ];

    return (
        <StatCard icon={<PawPrint size={32} />} label="Type Breakdown" value="">
            <div className="space-y-2">
                {types.map(type => {
                    const count = typeCounts[type.name];
                    const percentage = total > 0 ? (count / total) * 100 : 0;
                    if (count === 0) return null;
                    return (
                        <div key={type.name}>
                            <div className="flex justify-between items-center text-xs mb-1">
                                <div className="flex items-center gap-1.5 font-semibold">
                                    {type.icon}
                                    <span>{type.name}</span>
                                </div>
                                <span className="text-gray-400">{count}</span>
                            </div>
                            <div className="h-2 bg-black/50 rounded-full overflow-hidden">
                                <div className={`h-full rounded-full ${type.color}`} style={{ width: `${percentage}%` }} />
                            </div>
                        </div>
                    );
                })}
            </div>
        </StatCard>
    );
};


const ProfileScreen: React.FC<ProfileScreenProps> = ({ userProfile, bag, equippedAnimals, onUpdateProfile, onOpenSettings, maxEquipped, onOpenAchievements, achievementProgress }) => {
    const { username, displayName, points, profileAnimalScientificName } = userProfile;
    const [isPfpModalOpen, setIsPfpModalOpen] = useState(false);

    const leagueInfo = useMemo(() => getLeagueInfo(points), [points]);
    const { currentLeague, nextLeague, progressPercent } = leagueInfo;
    const LeagueIcon = currentLeague.Icon;

    const profileAnimal = useMemo(() => {
        return bag.find(a => a.scientificName === profileAnimalScientificName);
    }, [bag, profileAnimalScientificName]);

    const rarestFind = useMemo(() => {
        if (bag.length === 0) return null;
        return [...bag].sort((a, b) => (b.points || 0) - (a.points || 0))[0];
    }, [bag]);

    const unlockedAchievementsCount = useMemo(() => {
        return achievementProgress.filter(p => p.unlockedAt).length;
    }, [achievementProgress]);

    const handleSetPfp = async (animal: AnimalInfo) => {
        await onUpdateProfile({ profileAnimalScientificName: animal.scientificName });
        setIsPfpModalOpen(false);
    };

    return (
        <>
            <div className="w-full h-full bg-transparent z-10 flex flex-col">
                <header className="p-4 flex-shrink-0">
                    <h1 className="text-2xl text-center" style={{ fontFamily: 'var(--font-title)' }}>
                        Player Profile
                    </h1>
                </header>

                <main className="flex-grow overflow-y-auto p-4 space-y-6">
                    {/* Profile Hero */}
                    <div className="relative text-center -mt-4">
                        <div className="absolute top-0 left-0 right-0 h-20 bg-gradient-to-b from-[var(--bg-slate-gray)] to-transparent rounded-t-2xl" />
                        <button 
                            className="relative inline-block group mt-8"
                            onClick={() => { lightImpact(); setIsPfpModalOpen(true); }}
                            aria-label="Change profile picture"
                        >
                            <div className="w-28 h-28 bg-[var(--bg-deep-forest)] rounded-full flex items-center justify-center border-4 border-[var(--accent-teal)] overflow-hidden shadow-lg">
                                {profileAnimal?.imageDataUrl ? (
                                    <img src={profileAnimal.imageDataUrl} alt={profileAnimal.animalName} className="w-full h-full object-cover"/>
                                ) : (
                                    <User size={60} className="text-gray-400" />
                                )}
                            </div>
                            <div className="absolute inset-0 bg-black/60 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                <Camera size={32} className="text-white"/>
                            </div>
                        </button>
                        <div className="mt-2 flex items-center justify-center gap-2">
                             <h2 className="text-3xl font-bold text-white leading-tight">{displayName}</h2>
                             <button
                                onClick={() => { lightImpact(); onOpenSettings(); }}
                                aria-label="Settings"
                                className="p-2 rounded-full text-gray-400 hover:bg-[var(--bg-slate-gray)] hover:text-white transition-colors"
                            >
                                <Settings size={20} />
                            </button>
                        </div>
                        <p className="text-md text-[var(--text-secondary)]">@{username}</p>
                    </div>
                    
                    {/* League Progression Card */}
                    <div className="bg-[var(--bg-slate-gray)] p-4 rounded-lg">
                        <div className="flex justify-between items-center mb-2">
                            <div className="flex items-center gap-2">
                                <LeagueIcon className="w-8 h-8"/>
                                <span className="font-bold text-lg">{currentLeague.name} League</span>
                            </div>
                            {nextLeague && <span className="text-sm text-gray-400">Next: {nextLeague.name}</span>}
                        </div>
                        <div className="h-3 bg-black/50 rounded-full overflow-hidden border border-white/20">
                            <div className="h-full bg-gradient-to-r from-[var(--accent-teal)] to-[var(--accent-amber)] transition-all duration-500 rounded-full" style={{ width: `${progressPercent}%` }} />
                        </div>
                        <div className="text-right text-xs text-gray-300 mt-1">
                            {points.toLocaleString()} / {nextLeague ? nextLeague.minPoints.toLocaleString() : '---'} points
                        </div>
                    </div>


                    {/* Stats Section */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <StatCard 
                            icon={<Star size={32} className="text-[var(--accent-amber)] fill-current" />} 
                            label="Total Points" 
                            value={points.toLocaleString()} 
                        />
                        <StatCard 
                            icon={<PawPrint size={32} />} 
                            label="Animals Found" 
                            value={bag.length} 
                        />
                         <button onClick={() => { lightImpact(); onOpenAchievements(); }} className="w-full h-full">
                            <StatCard
                                icon={<Trophy size={32} className="text-yellow-400" />}
                                label="Achievements Unlocked"
                                value={`${unlockedAchievementsCount} / ${achievements.length}`}
                                className="text-left w-full h-full hover:bg-[var(--bg-steel-gray)] transition-colors"
                            />
                        </button>
                         {rarestFind && (
                             <StatCard
                                icon={<Crown size={32} className="text-yellow-400" />}
                                label="Rarest Find"
                                value={rarestFind.animalName || 'N/A'}
                                className="sm:col-span-2"
                            >
                                <div className="flex items-center gap-2 mt-1">
                                    <span className={`px-2 py-0.5 text-xs font-semibold rounded-full bg-black/20 text-white`}>
                                        {rarestFind.rarity}
                                    </span>
                                    <div className="flex items-center gap-1 text-[var(--accent-amber)] font-bold text-sm">
                                        <Star size={14} className="fill-current" />
                                        <span>{rarestFind.points}</span>
                                    </div>
                                </div>
                             </StatCard>
                         )}
                         <TypeBreakdown bag={bag} />
                    </div>
                    
                     {/* Snaps Showcase */}
                    <div>
                        <h3 className="text-lg font-bold text-[var(--accent-amber)] mb-2">My Snaps</h3>
                        <div className="flex justify-start items-center gap-2 sm:gap-4 p-2 bg-black/40 rounded-xl">
                            {Array.from({ length: maxEquipped }).map((_, index) => {
                                const animal = equippedAnimals[index];
                                return (
                                    <div
                                        key={animal?.scientificName || `empty-${index}`}
                                        className="w-14 h-14 sm:w-16 sm:h-16 flex-1 bg-black/40 rounded-full border-2 p-1 shadow-md flex items-center justify-center"
                                        style={{ borderColor: animal ? 'var(--accent-teal)' : 'var(--bg-steel-gray)', borderStyle: animal ? 'solid' : 'dashed' }}
                                        aria-label={animal ? `Snapped: ${animal.animalName}` : 'Empty snap slot'}
                                    >
                                        {animal?.imageDataUrl ? (
                                            <img src={animal.imageDataUrl} alt={animal.animalName || 'animal'} className="w-full h-full object-cover rounded-full" />
                                        ) : (
                                            <Plus size={24} className="text-gray-400" />
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                </main>
            </div>
            <SelectPFPModal 
                isOpen={isPfpModalOpen}
                onClose={() => setIsPfpModalOpen(false)}
                onSelect={handleSetPfp}
                bag={bag}
                currentPfpName={profileAnimalScientificName}
            />
        </>
    );
};

export default ProfileScreen;