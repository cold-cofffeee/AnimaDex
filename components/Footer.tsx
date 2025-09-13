

import React from 'react';
import { Egg, Trophy, Inbox, Backpack, Menu } from 'lucide-react';
import { lightImpact } from '../services/haptics';

interface FooterProps {
  onShowBag: () => void;
  onGoHome: () => void;
  onShowLeaders: () => void;
  onOpenMenu: () => void;
  onShowInbox: () => void;
  activeScreen: 'HOME' | 'BAG' | 'LEADERBOARD' | 'PROFILE' | 'INBOX' | string;
  unreadMessageCount: number;
}

const NavButton: React.FC<{
  onClick?: () => void;
  label: string;
  icon: React.ReactNode;
  isActive?: boolean;
  isDisabled?: boolean;
  badgeCount?: number;
}> = ({ onClick, label, icon, isActive = false, isDisabled = false, badgeCount = 0 }) => {
  const activeClass = 'text-[var(--accent-amber)]';
  const inactiveClass = 'text-[var(--text-secondary)]';

  const handleClick = () => {
    if (onClick) {
        lightImpact();
        onClick();
    }
  };

  return (
    <button 
      onClick={handleClick} 
      aria-label={label}
      disabled={isDisabled}
      className={`flex flex-col items-center justify-center gap-1 flex-1 transition-all duration-300 focus:outline-none focus:text-[var(--accent-amber)] disabled:opacity-50 disabled:cursor-not-allowed ${isActive ? activeClass : inactiveClass} hover:text-[var(--text-ivory)] relative`}
    >
      <div className={`transition-transform duration-300 ease-out ${isActive ? 'scale-150 -translate-y-2' : 'scale-100'}`}>
        {icon}
        {badgeCount > 0 && (
            <div className="absolute -top-1 -right-1.5 w-4 h-4 bg-red-500 rounded-full text-white text-[10px] flex items-center justify-center font-bold border-2 border-[var(--bg-deep-forest)]">
                {badgeCount > 9 ? '9+' : badgeCount}
            </div>
        )}
      </div>
      <span className="text-xs font-medium">{label}</span>
    </button>
  );
};


const Footer: React.FC<FooterProps> = ({ onShowBag, onGoHome, onShowLeaders, onOpenMenu, onShowInbox, activeScreen, unreadMessageCount }) => {
  return (
    <footer 
      className="fixed bottom-0 left-0 right-0 z-50 h-20 w-full bg-[var(--bg-deep-forest)]/80 backdrop-blur-md"
      aria-label="Main navigation"
    >
      <nav className="h-full flex justify-around items-center px-2">
        <NavButton onClick={onShowInbox} label="Inbox" icon={<Inbox size={28} />} isActive={activeScreen === 'INBOX'} badgeCount={unreadMessageCount}/>
        <NavButton onClick={onShowLeaders} label="Leaders" icon={<Trophy size={28} />} isActive={activeScreen === 'LEADERBOARD'} />
        <NavButton onClick={onGoHome} label="Home" icon={<Egg size={28} />} isActive={activeScreen === 'HOME'} />
        <NavButton onClick={onShowBag} label="Bag" icon={<Backpack size={28} />} isActive={activeScreen === 'BAG'} />
        <NavButton onClick={onOpenMenu} label="Menu" icon={<Menu size={28} />} isActive={false} />
      </nav>
    </footer>
  );
};

export default Footer;
