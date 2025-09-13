

import React, { useState, useMemo, useEffect } from 'react';
import { Star, Search, X } from 'lucide-react';
import { getLeagueForPoints } from '../data/leagues';
import { getLeaderboardData } from '../services/userService';
import type { LeaderboardEntry } from '../types';
import { isConfigured } from '../services/firebase';

interface LeaderboardScreenProps {
    userPoints: number;
    username: string;
    uid: string;
}

const LeaderboardScreen: React.FC<LeaderboardScreenProps> = ({ userPoints, username, uid }) => {
    const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
    const [isLoading, setIsLoading] = useState(isConfigured); // Only show loader if Firebase is configured
    const [activeTab, setActiveTab] = useState<'global' | 'regional'>('global');
    const [isSearchActive, setIsSearchActive] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        if (!isConfigured) return;

        const fetchLeaderboard = async () => {
            setIsLoading(true);
            const data = await getLeaderboardData();
            setLeaderboard(data);
            setIsLoading(false);
        };
        fetchLeaderboard();
    }, []);

    const userInLeaderboard = useMemo<LeaderboardEntry>(() => {
        const userEntry = leaderboard.find(p => p.uid === uid);
        return userEntry || { uid, rank: 'N/A', username, points: userPoints };
    }, [leaderboard, uid, username, userPoints]);
    
    const userLeague = useMemo(() => getLeagueForPoints(userPoints), [userPoints]);
    
    const filteredLeaderboard = useMemo(() => {
        if (!searchQuery) {
            return leaderboard;
        }
        return leaderboard.filter(player =>
            player.username.toLowerCase().includes(searchQuery.toLowerCase())
        );
    }, [searchQuery, leaderboard]);

    return (
        <div className="w-full h-full bg-transparent z-10 flex flex-col">
            <header className="p-4 border-b border-[var(--accent-amber)]/30 flex-shrink-0 flex flex-col gap-4">
                <div className="flex justify-between items-center h-8">
                    {isSearchActive ? (
                        <div className="relative w-full animate-fade-in">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={20} />
                            <input 
                                type="text"
                                placeholder="Search player..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full bg-[var(--bg-slate-gray)] border-2 border-[var(--bg-steel-gray)] rounded-lg py-2 pl-10 pr-10 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[var(--accent-amber)]"
                                autoFocus
                            />
                            <button
                                onClick={() => {
                                    setIsSearchActive(false);
                                    setSearchQuery('');
                                }}
                                className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-white"
                                aria-label="Close search"
                            >
                                <X size={20} />
                            </button>
                        </div>
                    ) : (
                        <>
                            <h1 className="text-2xl" style={{ fontFamily: 'var(--font-title)' }}>
                                Weekly Rankings
                            </h1>
                            <button 
                                onClick={() => setIsSearchActive(true)} 
                                aria-label="Search leaderboard"
                                className="p-1 text-gray-400 hover:text-white transition-colors"
                            >
                                <Search size={24} />
                            </button>
                        </>
                    )}
                </div>

                <div className="flex justify-center bg-[var(--bg-slate-gray)] p-1 rounded-lg">
                    <button 
                        onClick={() => setActiveTab('global')}
                        className={`w-1/2 py-2 px-4 rounded-md text-sm font-bold transition-colors ${activeTab === 'global' ? 'bg-[var(--accent-amber)] text-black' : 'text-gray-300'}`}
                    >
                        Global
                    </button>
                    <button 
                        onClick={() => setActiveTab('regional')}
                        disabled
                        className={`w-1/2 py-2 px-4 rounded-md text-sm font-bold transition-colors ${activeTab === 'regional' ? 'bg-[var(--accent-amber)] text-black' : 'text-gray-300'} disabled:opacity-50 disabled:cursor-not-allowed`}
                    >
                        Regional
                    </button>
                </div>
            </header>

            <main className="flex-grow overflow-y-auto relative">
                 {isLoading ? (
                    <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-12 h-12 border-4 border-t-4 border-[var(--bg-slate-gray)] border-t-[var(--accent-amber)] rounded-full animate-spin"></div>
                    </div>
                 ) : !isConfigured ? (
                    <div className="flex flex-col items-center justify-center h-full text-center text-gray-400 p-8">
                        <h2 className="text-xl font-bold text-white mb-1">Leaderboards Disabled</h2>
                        <p>Configure Firebase to enable online leaderboards.</p>
                    </div>
                 ) : filteredLeaderboard.length > 0 ? (
                    <div className="divide-y divide-[var(--bg-slate-gray)]">
                        {filteredLeaderboard.map(player => {
                            const playerLeague = getLeagueForPoints(player.points);
                            const LeagueIcon = playerLeague.Icon;
                            const isCurrentUser = player.uid === uid;
                            return (
                                <div key={player.uid} className={`p-3 flex items-center gap-4 hover:bg-[var(--bg-slate-gray)]/50 transition-colors ${isCurrentUser ? 'bg-[var(--bg-slate-gray)]' : ''}`}>
                                    <span className="text-lg font-bold w-8 text-center text-gray-400">{player.rank}</span>
                                    <LeagueIcon className="w-10 h-10 flex-shrink-0" />
                                    <div className="flex-grow">
                                        <p className="font-bold text-white">{player.username}</p>
                                        <p className="text-sm text-gray-400">{playerLeague.name}</p>
                                    </div>
                                    <div className="flex items-center gap-1 text-[var(--accent-amber)] font-bold text-lg">
                                        <Star size={16} className="fill-current" />
                                        <span>{player.points.toLocaleString()}</span>
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center h-full text-center text-gray-400 p-8">
                        <Search size={48} className="mb-4 text-[var(--accent-teal)]" />
                        <h2 className="text-xl font-bold text-white mb-1">{searchQuery ? 'No Players Found' : 'Leaderboard is Empty'}</h2>
                        <p>{searchQuery ? `Your search for "${searchQuery}" did not match any players.` : 'Be the first to get on the leaderboard!'}</p>
                    </div>
                )}
            </main>

            <footer className="flex-shrink-0 bg-[var(--bg-deep-forest)]/80 backdrop-blur-sm border-t-2 border-[var(--accent-amber)] p-3 shadow-lg">
                 <div className="p-3 flex items-center gap-4 bg-[var(--bg-slate-gray)] rounded-lg">
                    <span className="text-lg font-bold w-8 text-center text-white">{userInLeaderboard.rank}</span>
                    <userLeague.Icon className="w-10 h-10 flex-shrink-0" />
                    <div className="flex-grow">
                        <p className="font-bold text-white">{username}</p>
                        <p className="text-sm text-gray-400">{userLeague.name}</p>
                    </div>
                    <div className="flex items-center gap-1 text-[var(--accent-amber)] font-bold text-lg">
                        <Star size={16} className="fill-current" />
                        <span>{userPoints.toLocaleString()}</span>
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default LeaderboardScreen;