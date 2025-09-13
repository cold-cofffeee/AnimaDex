
import React, { useState, useEffect } from 'react';
import { X, User, AtSign, Lock, CheckCircle, AlertCircle } from 'lucide-react';
import type { UserProfile } from '../types';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUsername: string;
  currentDisplayName: string;
  onUpdateProfile: (updates: Partial<Pick<UserProfile, 'username' | 'displayName'>>) => Promise<void>;
}

// Simple validation helper
const validateUsername = (name: string) => {
    if (name.length < 3) return "Username must be at least 3 characters.";
    if (name.length > 15) return "Username must be 15 characters or less.";
    if (!/^[a-zA-Z0-9_]+$/.test(name)) return "Username can only contain letters, numbers, and underscores.";
    return "";
};


const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose, currentUsername, currentDisplayName, onUpdateProfile }) => {
  const [displayName, setDisplayName] = useState(currentDisplayName);
  const [username, setUsername] = useState(currentUsername);
  
  const [displayNameStatus, setDisplayNameStatus] = useState<'idle' | 'success'>('idle');
  const [usernameStatus, setUsernameStatus] = useState<'idle' | 'success'>('idle');
  const [usernameError, setUsernameError] = useState('');

  useEffect(() => {
    if (isOpen) {
        setDisplayName(currentDisplayName);
        setUsername(currentUsername);
        setDisplayNameStatus('idle');
        setUsernameStatus('idle');
        setUsernameError('');
    }
  }, [isOpen, currentDisplayName, currentUsername]);

  if (!isOpen) return null;

  const handleUpdateDisplayName = async () => {
    if (displayName.trim() === '' || displayName === currentDisplayName) return;
    await onUpdateProfile({ displayName: displayName.trim() });
    setDisplayNameStatus('success');
    setTimeout(() => setDisplayNameStatus('idle'), 2000);
  };

  const handleUpdateUsername = async () => {
    setUsernameError('');
    const validationError = validateUsername(username);
    if (validationError) {
      setUsernameError(validationError);
      return;
    }
    if (username === currentUsername) return;
    
    // In a local-only version, we can't check for uniqueness against a database.
    // We'll just update it directly.
    await onUpdateProfile({ username });
    setUsernameStatus('success');
    setTimeout(() => setUsernameStatus('idle'), 2000);
  };

  return (
    <div
      className="fixed inset-0 bg-black/70 backdrop-blur-sm z-40 flex items-center justify-center p-4 animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="bg-[var(--bg-deep-forest)] rounded-2xl p-6 border-2 border-[var(--accent-teal)] w-full max-w-md relative text-white animate-slide-up-fade flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="flex justify-between items-center pb-4 mb-4 border-b border-[var(--accent-amber)]/20 flex-shrink-0">
            <h2 className="text-2xl font-bold" style={{ fontFamily: 'var(--font-title)' }}>Settings</h2>
            <button
                onClick={onClose}
                className="p-2 rounded-full hover:bg-[var(--bg-slate-gray)] transition-colors"
                aria-label="Close"
            >
                <X size={24} />
            </button>
        </header>

        <main className="overflow-y-auto flex-grow pr-2 -mr-2 space-y-6">
          {/* Change Display Name */}
          <div>
            <label htmlFor="displayName" className="block text-sm font-medium text-gray-300 mb-1">Display Name</label>
            <div className="flex gap-2">
              <div className="relative flex-grow">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                <input
                  type="text"
                  id="displayName"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full bg-[var(--bg-slate-gray)] border-2 border-[var(--bg-steel-gray)] rounded-lg py-2 pl-10 pr-4 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[var(--accent-amber)]"
                />
              </div>
              <button onClick={handleUpdateDisplayName} disabled={displayNameStatus !== 'idle'} className="px-4 py-2 bg-[var(--accent-amber)] text-black font-bold rounded-lg hover:bg-amber-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed w-20 flex justify-center items-center">
                {displayNameStatus === 'success' ? <CheckCircle size={20} /> : 'Save'}
              </button>
            </div>
          </div>
          
          {/* Change Username */}
          <div>
            <label htmlFor="username" className="block text-sm font-medium text-gray-300 mb-1">Username</label>
            <div className="flex gap-2">
              <div className="relative flex-grow">
                  <AtSign className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                  <input
                    type="text"
                    id="username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full bg-[var(--bg-slate-gray)] border-2 border-[var(--bg-steel-gray)] rounded-lg py-2 pl-10 pr-4 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[var(--accent-amber)]"
                  />
              </div>
               <button onClick={handleUpdateUsername} disabled={usernameStatus !== 'idle'} className="px-4 py-2 bg-[var(--accent-amber)] text-black font-bold rounded-lg hover:bg-amber-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed w-20 flex justify-center items-center">
                {usernameStatus === 'success' ? <CheckCircle size={20} /> : 'Save'}
              </button>
            </div>
             {usernameError && <p className="text-red-400 text-sm mt-2 flex items-center gap-1"><AlertCircle size={16}/> {usernameError}</p>}
          </div>

          {/* Change Password Placeholder */}
           <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Account</label>
            <button
                disabled
                className="w-full flex items-center justify-center gap-2 bg-[var(--bg-steel-gray)] text-white font-bold py-2.5 px-4 rounded-lg disabled:opacity-50 cursor-not-allowed"
            >
                <Lock size={18} /> Account management disabled
            </button>
          </div>
        </main>
      </div>
    </div>
  );
};

export default SettingsModal;
