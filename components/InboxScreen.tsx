
import React, { useState, useMemo } from 'react';
import type { InboxMessage } from '../types';
import { Inbox, Trash2, Mail, Gift, Newspaper, Shield, Bell } from 'lucide-react';
import MessageModal from './MessageModal';
import { lightImpact } from '../services/haptics';

interface InboxScreenProps {
    messages: InboxMessage[];
    onMarkAsRead: (messageId: string) => void;
    onDeleteMessage: (messageId: string) => void;
    onDeleteAllRead: () => void;
    // FIX: Update onClaimReward to return a Promise, matching the expected type in MessageModal.
    onClaimReward: (messageId: string) => Promise<void>;
}

type MessageCategory = 'all' | InboxMessage['type'];

const categories: { id: MessageCategory, label: string, icon: React.ReactNode }[] = [
    { id: 'all', label: 'All', icon: <Bell size={18} /> },
    { id: 'reward', label: 'Rewards', icon: <Gift size={18} /> },
    { id: 'news', label: 'News', icon: <Newspaper size={18} /> },
    { id: 'challenge', label: 'Challenges', icon: <Shield size={18} /> },
    { id: 'system', label: 'System', icon: <Mail size={18} /> },
];

const MessageIcon: React.FC<{ type: InboxMessage['type'] }> = ({ type }) => {
    switch(type) {
        case 'reward': return <Gift className="text-amber-400" size={24} />;
        case 'news': return <Newspaper className="text-sky-400" size={24} />;
        case 'challenge': return <Shield className="text-violet-400" size={24} />;
        case 'system': return <Mail className="text-teal-400" size={24} />;
        default: return <Mail className="text-gray-400" size={24} />;
    }
}

const EmptyState: React.FC<{ type: MessageCategory }> = ({ type }) => {
    const messages: Record<MessageCategory, { icon: React.ReactNode, title: string, body: string }> = {
        all: { icon: <Inbox size={64} />, title: 'Inbox is Empty', body: 'No messages here right now.' },
        reward: { icon: <Gift size={64} />, title: 'No Rewards', body: 'You have no pending rewards to claim.' },
        news: { icon: <Newspaper size={64} />, title: 'No News', body: 'Check back later for updates.' },
        challenge: { icon: <Shield size={64} />, title: 'No Challenges', body: 'No active challenges at the moment.' },
        system: { icon: <Mail size={64} />, title: 'No System Messages', body: 'Your system inbox is clear.' },
    };
    const { icon, title, body } = messages[type];
    return (
        <div className="flex flex-col items-center justify-center h-full text-center text-[var(--text-secondary)] p-4">
            <div className="mb-4 text-[var(--accent-teal)]">{icon}</div>
            <h2 className="text-2xl font-bold text-white mb-2">{title}</h2>
            <p>{body}</p>
        </div>
    );
};


const InboxScreen: React.FC<InboxScreenProps> = ({ messages, onMarkAsRead, onDeleteMessage, onDeleteAllRead, onClaimReward }) => {
    const [selectedMessage, setSelectedMessage] = useState<InboxMessage | null>(null);
    const [activeCategory, setActiveCategory] = useState<MessageCategory>('all');

    const handleMessageClick = (message: InboxMessage) => {
        lightImpact();
        onMarkAsRead(message.id);
        setSelectedMessage(message);
    };

    const closeModal = () => {
        setSelectedMessage(null);
    };
    
    const filteredMessages = useMemo(() => {
        if (activeCategory === 'all') return messages;
        return messages.filter(m => m.type === activeCategory);
    }, [messages, activeCategory]);

    const hasReadMessages = messages.some(m => m.isRead);

    return (
        <>
        <div className="w-full h-full bg-transparent z-10 flex flex-col">
            <header className="p-4 border-b border-[var(--accent-amber)]/30 flex-shrink-0 flex justify-between items-center">
                <h1 className="text-2xl" style={{ fontFamily: 'var(--font-title)' }}>
                    Inbox
                </h1>
                <button
                    onClick={onDeleteAllRead}
                    disabled={!hasReadMessages}
                    className="flex items-center gap-2 text-sm text-red-400 font-semibold hover:text-red-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    aria-label="Delete all read messages"
                >
                    <Trash2 size={16} />
                    Clear Read
                </button>
            </header>
            
            <div className="flex-shrink-0 px-2 pt-2 border-b border-[var(--accent-amber)]/30">
                <div className="flex items-center gap-1 overflow-x-auto pb-px">
                    {categories.map(cat => (
                         <button 
                            key={cat.id} 
                            onClick={() => setActiveCategory(cat.id)} 
                            className={`flex-shrink-0 flex items-center gap-2 px-3 py-2 rounded-t-lg text-sm font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-inset focus:ring-[var(--accent-amber)] ${activeCategory === cat.id ? 'bg-[var(--bg-slate-gray)] text-[var(--accent-amber)]' : 'text-gray-400 hover:bg-[var(--bg-slate-gray)]/50 hover:text-white'}`}
                        >
                             {cat.icon}
                             <span>{cat.label}</span>
                         </button>
                    ))}
                </div>
            </div>

            <main className="flex-grow overflow-y-auto">
                {messages.length === 0 ? (
                    <EmptyState type="all" />
                ) : filteredMessages.length === 0 ? (
                    <EmptyState type={activeCategory} />
                ) : (
                    <div className="divide-y divide-[var(--bg-slate-gray)]">
                        {filteredMessages.map(message => (
                            <button
                                key={message.id}
                                onClick={() => handleMessageClick(message)}
                                className={`w-full text-left p-4 flex items-center gap-4 transition-colors ${!message.isRead ? 'bg-[var(--bg-steel-gray)]/20' : ''} hover:bg-[var(--bg-slate-gray)]`}
                            >
                                <div className="relative">
                                    <MessageIcon type={message.type} />
                                    {!message.isRead && (
                                        <div className="absolute -top-1 -left-1 w-3 h-3 bg-red-500 rounded-full border-2 border-[var(--bg-deep-forest)]"></div>
                                    )}
                                </div>
                                <div className="flex-grow overflow-hidden">
                                    <p className={`font-bold truncate ${!message.isRead ? 'text-white' : 'text-gray-300'}`}>{message.title}</p>
                                    <p className="text-sm text-gray-400 truncate">{message.body}</p>
                                </div>
                                <span className="text-xs text-gray-500 flex-shrink-0">
                                    {new Date(message.timestamp).toLocaleDateString()}
                                </span>
                            </button>
                        ))}
                    </div>
                )}
            </main>
        </div>
        
        {selectedMessage && (
            <MessageModal 
                message={selectedMessage}
                onClose={closeModal}
                onDelete={onDeleteMessage}
                onClaimReward={onClaimReward}
            />
        )}
        </>
    );
};

export default InboxScreen;