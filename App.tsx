

import React, { useState, useCallback, useMemo, useEffect, useRef } from 'react';
import type { AnimalInfo, UserProfile, InboxMessage, UserQuestProgress, Achievement } from './types';

import HomeScreen from './components/HomeScreen';
import GameHUD from './components/GameHUD';
import Footer from './components/Footer';
import BagScreen from './components/BagScreen';
import ShoutOut from './components/ShoutOut';
import EquipModal from './components/EquipModal';
import LeaguesModal from './components/LeaguesModal';
import LeaderboardScreen from './components/LeaderboardScreen';
import ProfileScreen from './components/ProfileScreen';
import CameraView from './components/CameraView';
import InboxScreen from './components/InboxScreen';
import Menu from './components/Menu';
import SettingsModal from './components/SettingsModal';
import GuideModal from './components/HowToPlayModal';
import AboutModal from './components/AboutModal';
import QuestsModal from './components/QuestsModal';
import AchievementToast from './components/AchievementToast';
import AchievementsModal from './components/AchievementsModal';
import AuthModal from './components/AuthModal';
import Loader from './components/Loader';
import { initialMessages } from './data/messages';
import { dailyQuests } from './data/quests';
import { achievements } from './data/achievements';
// FIX: Update Firebase imports to use v8 compatibility API and fix "no exported member" errors.
import firebase from 'firebase/compat/app';
import 'firebase/compat/auth';
import { auth, isConfigured } from './services/firebase';
import { loadUserProfile, saveUserProfile, createInitialUserProfile, deleteUserProfile } from './services/userService';

type AppState = 'HOME' | 'IDENTIFYING' | 'BAG' | 'LEADERBOARD' | 'PROFILE' | 'INBOX';
type IdentificationSource = 'camera' | 'upload';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>('HOME');
  const [shoutOutAnimal, setShoutOutAnimal] = useState<AnimalInfo | null>(null);
  const [isEquipModalOpen, setIsEquipModalOpen] = useState(false);
  const [isLeaguesModalOpen, setIsLeaguesModalOpen] = useState(false);
  const [initialIdentificationSource, setInitialIdentificationSource] = useState<IdentificationSource | null>(null);
  
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const anonymousUidRef = useRef<string | null>(null);

  const [inboxMessages, setInboxMessages] = useState<InboxMessage[]>(initialMessages);
  
  // Modal states
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isGuideOpen, setIsGuideOpen] = useState(false);
  const [isAboutOpen, setIsAboutOpen] = useState(false);
  const [isQuestsModalOpen, setIsQuestsModalOpen] = useState(false);
  const [isAchievementsModalOpen, setIsAchievementsModalOpen] = useState(false);
  
  // Achievement Toast State
  const [justUnlockedAchievement, setJustUnlockedAchievement] = useState<Achievement | null>(null);
  const [isAchievementToastVisible, setIsAchievementToastVisible] = useState(false);

  useEffect(() => {
    if (!isConfigured) {
        const setupLocalGuest = async () => {
            const localGuestUid = 'local-guest';
            let profile = await loadUserProfile(localGuestUid);
            if (!profile) {
                const mockUser = {
                    uid: localGuestUid,
                    isAnonymous: true,
                    displayName: 'Guest',
                } as firebase.User;
                profile = createInitialUserProfile(mockUser);
                await saveUserProfile(localGuestUid, profile);
            }
            setUserProfile(profile);
            setIsAuthLoading(false);
        };
        setupLocalGuest();
        return;
    }
    
    if (!auth) {
        console.error("Firebase is configured but the auth object is not available.");
        setIsAuthLoading(false);
        return;
    }

    const unsubscribe = auth.onAuthStateChanged(async (user) => {
        let currentUser = user;
        if (!currentUser) {
            try {
                const userCredential = await auth.signInAnonymously();
                currentUser = userCredential.user;
            } catch (error) {
                console.error("Anonymous sign-in failed:", error);
                if (String(error).includes('api-key-not-valid')) {
                    console.error("Firebase API Key is not valid. Please check your configuration in services/firebaseConfig.ts");
                }
                setIsAuthLoading(false);
                return;
            }
        }
        
        let profile = await loadUserProfile(currentUser.uid);

        // Handle account linking data migration
        if (!currentUser.isAnonymous && anonymousUidRef.current) {
            const guestProfile = await loadUserProfile(anonymousUidRef.current);
            if (guestProfile) {
                // Merge guest data into the new permanent profile
                profile = {
                    ...guestProfile,
                    uid: currentUser.uid,
                    isAnonymous: false,
                    displayName: currentUser.displayName || guestProfile.displayName,
                    username: currentUser.displayName?.replace(/\s/g, '') || guestProfile.username,
                };
                await deleteUserProfile(anonymousUidRef.current); // Clean up old guest profile
            }
            anonymousUidRef.current = null;
        }

        if (!profile) {
            profile = createInitialUserProfile(currentUser);
        }

        if (currentUser.isAnonymous) {
            anonymousUidRef.current = currentUser.uid;
        }

        await saveUserProfile(currentUser.uid, profile);
        setUserProfile(profile);
        setIsAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);


  const MAX_EQUIPPED = 5;

  const bag = useMemo(() => userProfile?.bag ?? [], [userProfile]);
  const equippedAnimals = useMemo(() => userProfile?.equippedAnimals ?? [], [userProfile]);
  const totalPoints = useMemo(() => userProfile?.points ?? 0, [userProfile]);
  const unreadMessageCount = useMemo(() => inboxMessages.filter(m => !m.isRead).length, [inboxMessages]);
  const hasUnclaimedQuests = useMemo(() => userProfile?.questProgress.some(q => q.isCompleted && !q.isClaimed) ?? false, [userProfile]);
  const profileAnimal = useMemo(() => bag.find(a => a.scientificName === userProfile?.profileAnimalScientificName), [bag, userProfile?.profileAnimalScientificName]);


  const handleGoHome = () => {
    setInitialIdentificationSource(null);
    setAppState('HOME');
  };
  
  const handleStartCamera = () => {
    setInitialIdentificationSource('camera');
    setAppState('IDENTIFYING');
  };

  const handleUpload = () => {
    setInitialIdentificationSource('upload');
    setAppState('IDENTIFYING');
  };

  const handleShowBag = () => setAppState('BAG');
  const handleShowLeaderboard = () => setAppState('LEADERBOARD');
  const handleShowProfile = () => setAppState('PROFILE');
  const handleShowInbox = () => setAppState('INBOX');

  // Menu and modal handlers
  const handleOpenMenu = () => setIsMenuOpen(true);
  const handleCloseMenu = () => setIsMenuOpen(false);
  const handleOpenSettings = () => setIsSettingsOpen(true);
  const handleCloseSettings = () => setIsSettingsOpen(false);
  const handleOpenGuide = () => setIsGuideOpen(true);
  const handleCloseGuide = () => setIsGuideOpen(false);
  const handleOpenAbout = () => setIsAboutOpen(true);
  const handleCloseAbout = () => setIsAboutOpen(false);
  const handleOpenQuestsModal = () => setIsQuestsModalOpen(true);
  const handleCloseQuestsModal = () => setIsQuestsModalOpen(false);
  const handleOpenAchievementsModal = () => setIsAchievementsModalOpen(true);
  const handleCloseAchievementsModal = () => setIsAchievementsModalOpen(false);
  const handleOpenAuthModal = () => setIsAuthModalOpen(true);
  const handleCloseAuthModal = () => setIsAuthModalOpen(false);
  
  const handleUpdateProfile = async (updates: Partial<UserProfile>) => {
    if (!userProfile) return;
    const updatedProfile = { ...userProfile, ...updates };
    setUserProfile(updatedProfile);
    await saveUserProfile(userProfile.uid, updatedProfile);
  };
  
  const handleAddToBag = async (animal: AnimalInfo) => {
    if (!userProfile) return;

    const isAlreadyInBag = userProfile.bag.some(item => item.scientificName === animal.scientificName);
    if (!isAlreadyInBag && animal.imageDataUrl) {
      const newAnimalData = { ...animal };
      const newBag = [...userProfile.bag, newAnimalData];
      const newPoints = userProfile.points + (newAnimalData.points || 0);
      
      const newQuestProgress = userProfile.questProgress.map(progress => {
        const quest = dailyQuests.find(q => q.id === progress.questId);
        if (!quest || progress.isCompleted) return progress;
        let questProgressed = false;
        switch (quest.metric) {
          case 'totalScans': questProgressed = true; break;
          case 'rarity': if (newAnimalData.rarity === quest.target) questProgressed = true; break;
          case 'type': if (newAnimalData.animalType === quest.target) questProgressed = true; break;
        }
        if (questProgressed) {
          const newProg = progress.progress + 1;
          return { ...progress, progress: newProg, isCompleted: newProg >= quest.goal };
        }
        return progress;
      });

      const newlyUnlocked: Achievement[] = [];
      const bagWithNewAnimal = [...userProfile.bag, newAnimalData];
      const newAchievementProgress = userProfile.achievementProgress.map(progress => {
        const achievement = achievements.find(a => a.id === progress.achievementId);
        if (!achievement || progress.unlockedAt) return progress;
        let achievementProgressed = false; let currentProgress = progress.progress;
        switch (achievement.metric) {
          case 'totalCollected': currentProgress = bagWithNewAnimal.length; achievementProgressed = true; break;
          case 'rarity': if (newAnimalData.rarity === achievement.target) { currentProgress += 1; achievementProgressed = true; } break;
          case 'type': if (newAnimalData.animalType === achievement.target) { const typeCount = bagWithNewAnimal.filter(a => a.animalType === achievement.target).length; currentProgress = typeCount; achievementProgressed = true; } break;
        }
        if (achievementProgressed) {
          const isNowUnlocked = currentProgress >= achievement.goal;
          if (isNowUnlocked) newlyUnlocked.push(achievement);
          return { ...progress, progress: currentProgress, unlockedAt: isNowUnlocked ? new Date().toISOString() : undefined };
        }
        return progress;
      });

      const achievementPoints = newlyUnlocked.reduce((sum, ach) => sum + ach.reward, 0);
      const finalPoints = newPoints + achievementPoints;

      await handleUpdateProfile({ bag: newBag, points: finalPoints, questProgress: newQuestProgress, achievementProgress: newAchievementProgress });
      
      if (newlyUnlocked.length > 0) {
        setJustUnlockedAchievement(newlyUnlocked[0]);
        setIsAchievementToastVisible(true);
        setTimeout(() => setIsAchievementToastVisible(false), 4000);
      }
      
      setShoutOutAnimal(newAnimalData);
      setTimeout(() => setShoutOutAnimal(null), 4000);
    }
  };

  const handleToggleEquip = async (animalToToggle: AnimalInfo) => {
    if (!userProfile) return;
    const currentEquipped = userProfile.equippedAnimals;
    const isCurrentlyEquipped = currentEquipped.some(animal => animal.scientificName === animalToToggle.scientificName);
    let newEquipped: AnimalInfo[];

    if (isCurrentlyEquipped) {
        newEquipped = currentEquipped.filter(animal => animal.scientificName !== animalToToggle.scientificName);
    } else {
        if (currentEquipped.length < MAX_EQUIPPED) {
            newEquipped = [...currentEquipped, animalToToggle];
        } else {
            return; 
        }
    }
    await handleUpdateProfile({ equippedAnimals: newEquipped });
  };
  
  const handleRemoveFromBag = async (animalToRemove: AnimalInfo) => {
    if (!userProfile) return;
    const newBag = userProfile.bag.filter(animal => animal.scientificName !== animalToRemove.scientificName);
    const newEquipped = userProfile.equippedAnimals.filter(animal => animal.scientificName !== animalToRemove.scientificName);
    const pointsLost = animalToRemove.points || 0;
    const newPoints = Math.max(0, userProfile.points - pointsLost);

    const profileUpdates: Partial<UserProfile> = { bag: newBag, equippedAnimals: newEquipped, points: newPoints };
    if (userProfile.profileAnimalScientificName === animalToRemove.scientificName) {
        profileUpdates.profileAnimalScientificName = null;
    }
    
    await handleUpdateProfile(profileUpdates);
  };
  
  const handleOpenEquipModal = () => {
    if (equippedAnimals.length < MAX_EQUIPPED) {
      setIsEquipModalOpen(true);
    }
  };

  const handleCloseEquipModal = () => setIsEquipModalOpen(false);
  
  const handleOpenLeaguesModal = () => setIsLeaguesModalOpen(true);
  const handleCloseLeaguesModal = () => setIsLeaguesModalOpen(false);

  const handleEquipFromModal = (animalToEquip: AnimalInfo) => {
    handleToggleEquip(animalToEquip);
    handleCloseEquipModal();
  };

  const handleMarkMessageAsRead = (messageId: string) => {
    setInboxMessages(messages => messages.map(msg => msg.id === messageId ? { ...msg, isRead: true } : msg));
  };

  const handleDeleteMessage = (messageId: string) => {
    setInboxMessages(messages => messages.filter(msg => msg.id !== messageId));
  };
  
  const handleDeleteAllReadMessages = () => {
    setInboxMessages(messages => messages.filter(msg => !msg.isRead));
  };

  const handleClaimReward = async (messageId: string) => {
    if (!userProfile) return;
    const message = inboxMessages.find(msg => msg.id === messageId);
    if (message && message.type === 'reward' && message.rewardPoints) {
      const newPoints = userProfile.points + (message.rewardPoints || 0);
      await handleUpdateProfile({ points: newPoints });
      const updatedMessage = { ...message, isRead: true, rewardPoints: undefined };
      setInboxMessages(messages => messages.map(msg => msg.id === messageId ? updatedMessage : msg));
      handleDeleteMessage(messageId);
    }
  };

  const handleClaimQuestReward = async (questId: string) => {
    if (!userProfile) return;
    const questProgress = userProfile.questProgress.find(q => q.questId === questId);
    const quest = dailyQuests.find(q => q.id === questId);

    if (questProgress && quest && questProgress.isCompleted && !questProgress.isClaimed) {
        const newPoints = userProfile.points + quest.reward;
        const newQuestProgress = userProfile.questProgress.map(q => 
            q.questId === questId ? { ...q, isClaimed: true } : q
        );
        await handleUpdateProfile({ points: newPoints, questProgress: newQuestProgress });
    }
  };

  const handleLogout = async () => {
    if (!auth) return;
    // FIX: Use auth.signOut with v8 compat syntax.
    await auth.signOut();
    setIsMenuOpen(false);
    // onAuthStateChanged will handle signing in a new anonymous user
  };

  if (isAuthLoading) {
      return (
          <div className="w-screen h-screen flex flex-col items-center justify-center bg-[var(--bg-deep-forest)]">
              <div className="w-12 h-12 border-4 border-t-4 border-[var(--bg-slate-gray)] border-t-[var(--accent-amber)] rounded-full animate-spin"></div>
              <p className="text-lg text-white mt-4 uppercase tracking-widest" style={{ fontFamily: 'var(--font-title)' }}>
                  Loading...
              </p>
          </div>
      );
  }

  if (!userProfile) {
      // This state should ideally not be reached due to anonymous sign-in, but it's a good fallback.
      return <div className="w-screen h-screen flex items-center justify-center">Authentication Error. Please refresh.</div>;
  }


  const renderAppContent = () => {
    switch (appState) {
        case 'HOME':
            return <HomeScreen 
                        onStartCamera={handleStartCamera} 
                        onUploadClick={handleUpload} 
                        equippedAnimals={equippedAnimals} 
                        onOpenEquipModal={handleOpenEquipModal} 
                        maxEquipped={MAX_EQUIPPED}
                        onOpenQuestsModal={handleOpenQuestsModal}
                        hasUnclaimedQuests={hasUnclaimedQuests}
                    />;
        case 'BAG':
            return <BagScreen bag={bag} equippedAnimals={equippedAnimals} onToggleEquip={handleToggleEquip} onRemoveFromBag={handleRemoveFromBag} maxEquipped={MAX_EQUIPPED} />;
        case 'LEADERBOARD':
            return <LeaderboardScreen userPoints={totalPoints} username={userProfile.username} uid={userProfile.uid} />;
        case 'PROFILE':
            return <ProfileScreen
                        userProfile={userProfile}
                        bag={bag}
                        equippedAnimals={equippedAnimals}
                        onUpdateProfile={handleUpdateProfile}
                        onOpenSettings={handleOpenSettings}
// FIX: Corrected typo from `maxEquipped` to `MAX_EQUIPPED`.
                        maxEquipped={MAX_EQUIPPED}
                        onOpenAchievements={handleOpenAchievementsModal}
                        achievementProgress={userProfile.achievementProgress}
                    />;
        case 'INBOX':
            return <InboxScreen 
                        messages={inboxMessages}
                        onMarkAsRead={handleMarkMessageAsRead}
                        onDeleteMessage={handleDeleteMessage}
                        onDeleteAllRead={handleDeleteAllReadMessages}
                        onClaimReward={handleClaimReward}
                    />;
        case 'IDENTIFYING':
            if (initialIdentificationSource) {
                return <CameraView 
                            initialSource={initialIdentificationSource} 
                            onExit={handleGoHome}
                            bag={bag}
                            onAddToBag={handleAddToBag}
                        />;
            }
            handleGoHome();
            return null;
        default:
            return null;
    }
  };
  
  return (
    <div className="w-screen h-screen bg-transparent text-[var(--text-primary)] flex flex-col overflow-hidden">
      {appState === 'HOME' && <GameHUD 
        userProfile={userProfile}
        bag={bag}
        collectedCount={bag.length} 
        onLeagueClick={handleOpenLeaguesModal} 
        onProfileClick={handleShowProfile}
      />}

      <main className={`flex-grow relative min-h-0 bg-[var(--bg-slate-gray)] ${appState === 'HOME' ? 'pt-20' : ''} ${['BAG', 'LEADERBOARD', 'PROFILE', 'INBOX'].includes(appState) ? 'pb-20' : ''}`}>
        <div className="w-full h-full">
          {renderAppContent()}
        </div>
      </main>
      
      <AchievementToast achievement={justUnlockedAchievement} isVisible={isAchievementToastVisible} />

      <Footer 
        activeScreen={appState}
        onGoHome={handleGoHome}
        onShowBag={handleShowBag} 
        onShowLeaders={handleShowLeaderboard}
        onOpenMenu={handleOpenMenu}
        onShowInbox={handleShowInbox}
        unreadMessageCount={unreadMessageCount}
      />

      <ShoutOut animal={shoutOutAnimal} />
      
      <EquipModal 
        isOpen={isEquipModalOpen}
        onClose={handleCloseEquipModal}
        onEquip={handleEquipFromModal}
        bag={bag}
        equippedAnimals={equippedAnimals}
      />

      <LeaguesModal
        isOpen={isLeaguesModalOpen}
        onClose={handleCloseLeaguesModal}
        totalPoints={totalPoints}
      />

      <Menu
        isOpen={isMenuOpen}
        onClose={handleCloseMenu}
        onOpenSettings={handleOpenSettings}
        onOpenGuide={handleOpenGuide}
        onOpenAbout={handleOpenAbout}
        onLogin={handleOpenAuthModal}
        onLogout={handleLogout}
        userProfile={userProfile}
        profileAnimal={profileAnimal}
        onShowProfile={() => {
            handleShowProfile();
            handleCloseMenu();
        }}
      />
      
      <AuthModal 
        isOpen={isAuthModalOpen}
        onClose={handleCloseAuthModal}
      />

      <SettingsModal
          isOpen={isSettingsOpen}
          onClose={handleCloseSettings}
          currentUsername={userProfile.username}
          currentDisplayName={userProfile.displayName}
          onUpdateProfile={handleUpdateProfile}
      />
      
      <GuideModal isOpen={isGuideOpen} onClose={handleCloseGuide} />
      <AboutModal isOpen={isAboutOpen} onClose={handleCloseAbout} />
      <QuestsModal
        isOpen={isQuestsModalOpen}
        onClose={handleCloseQuestsModal}
        quests={dailyQuests}
        questProgress={userProfile.questProgress}
        onClaim={handleClaimQuestReward}
      />
       <AchievementsModal
        isOpen={isAchievementsModalOpen}
        onClose={handleCloseAchievementsModal}
        userProgress={userProfile.achievementProgress}
      />
    </div>
  );
};

export default App;
