import React from 'react';
import { X, Settings, HelpCircle, Info, LogIn, User, Star, LogOut } from 'lucide-react';
import type { UserProfile, AnimalInfo } from '../types';
import { lightImpact } from '../services/haptics';

interface MenuProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenSettings: () => void;
  onOpenGuide: () => void;
  onOpenAbout: () => void;
  onLogin: () => void;
  onLogout: () => void;
  userProfile: UserProfile;
  profileAnimal?: AnimalInfo;
  onShowProfile: () => void;
}

const MenuItem: React.FC<{ icon: React.ReactNode; label: string; onClick: () => void; className?: string; disabled?: boolean }> = ({ icon, label, onClick, className = '', disabled }) => (
    <button
        onClick={onClick}
        disabled={disabled}
        className={`flex items-center gap-4 p-4 w-full text-left rounded-lg text-lg text-gray-200 hover:bg-[var(--bg-steel-gray)] transition-colors focus:outline-none focus:bg-[var(--bg-steel-gray)] disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
    >
        {icon}
        <span>{label}</span>
    </button>
);

const AnimatedMenuItem: React.FC<{ children: React.ReactNode; isOpen: boolean; delay: number }> = ({ children, isOpen, delay }) => (
    <div
      style={{ transitionDelay: `${delay}ms` }}
      className={`transition-all duration-300 ease-out ${isOpen ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-5'}`}
    >
      {children}
    </div>
);


const Menu: React.FC<MenuProps> = ({ isOpen, onClose, onOpenSettings, onOpenGuide, onOpenAbout, onLogin, onLogout, userProfile, profileAnimal, onShowProfile }) => {
  const handleItemClick = (action: () => void) => {
    lightImpact();
    action();
  };

  const menuItems = [
    { icon: <Settings size={24} />, label: "Settings", action: onOpenSettings },
    { icon: <HelpCircle size={24} />, label: "How to Play", action: onOpenGuide },
    { icon: <Info size={24} />, label: "About", action: onOpenAbout },
  ];
  
  const authAction = { icon: <LogIn size={24} className="text-green-400"/>, label: "Login / Sign Up", action: onLogin };
  const logoutAction = { icon: <LogOut size={24} />, label: "Logout", action: onLogout };

  return (
    <div
      className={`fixed inset-0 bg-black/60 backdrop-blur-sm z-50 transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="absolute top-0 right-0 h-full menu-bg-pattern w-full max-w-xs shadow-2xl border-l-2 border-[var(--accent-amber)]/50 flex flex-col transition-transform duration-300 ease-in-out"
        style={{ transform: isOpen ? 'translateX(0%)' : 'translateX(100%)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <header className="flex justify-between items-center p-4 border-b border-[var(--accent-amber)]/20 flex-shrink-0">
            <h2 className="text-2xl font-bold" style={{ fontFamily: 'var(--font-title)' }}>Menu</h2>
            <button
                onClick={onClose}
                className="p-2 rounded-full hover:bg-[var(--bg-slate-gray)] transition-colors"
                aria-label="Close Menu"
            >
                <X size={24} />
            </button>
        </header>

        <div className="p-4 border-b border-[var(--accent-amber)]/20">
             <button onClick={() => handleItemClick(onShowProfile)} className="group flex items-center gap-4 w-full text-left p-2 rounded-lg hover:bg-[var(--bg-steel-gray)] transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[var(--bg-deep-forest)] focus:ring-[var(--accent-amber)]">
                <div className="w-16 h-16 bg-[var(--bg-deep-forest)] rounded-full flex items-center justify-center border-2 border-[var(--accent-teal)] overflow-hidden shadow-lg transition-all duration-300 group-hover:ring-2 group-hover:ring-[var(--accent-amber)]/50">
                     {profileAnimal?.imageDataUrl ? (
                        <img src={profileAnimal.imageDataUrl} alt={profileAnimal.animalName} className="w-full h-full object-cover"/>
                    ) : (
                        <User size={32} className="text-gray-400" />
                    )}
                </div>
                <div className="flex-grow min-w-0">
                    <p className="font-bold text-white text-lg leading-tight truncate">{userProfile.displayName}</p>
                    <div className="flex items-center gap-1 text-[var(--accent-amber)] font-semibold text-sm">
                        <Star size={14} className="fill-current" />
                        <span>{userProfile.points.toLocaleString()} points</span>
                    </div>
                </div>
            </button>
        </div>

        <nav className="flex-grow p-4 space-y-2">
            {menuItems.map((item, index) => (
                <AnimatedMenuItem key={item.label} isOpen={isOpen} delay={100 + index * 50}>
                    <MenuItem 
                        icon={item.icon} 
                        label={item.label} 
                        onClick={() => {
                            handleItemClick(item.action);
                            onClose();
                        }} 
                    />
                </AnimatedMenuItem>
            ))}
        </nav>

        <footer className="p-4 space-y-2 border-t border-[var(--accent-amber)]/20 flex-shrink-0">
             {userProfile.isAnonymous ? (
                <AnimatedMenuItem isOpen={isOpen} delay={100 + menuItems.length * 50}>
                     <MenuItem 
                        icon={authAction.icon} 
                        label={authAction.label} 
                        onClick={() => {
                            handleItemClick(authAction.action);
                            onClose();
                        }} 
                    />
                </AnimatedMenuItem>
             ) : (
                 <AnimatedMenuItem isOpen={isOpen} delay={150 + menuItems.length * 50}>
                     <MenuItem 
                        icon={logoutAction.icon} 
                        label={logoutAction.label} 
                        className="text-red-400 hover:bg-red-900/50"
                        onClick={() => handleItemClick(onLogout)} 
                    />
                </AnimatedMenuItem>
             )}
        </footer>
      </div>
    </div>
  );
};

export default Menu;