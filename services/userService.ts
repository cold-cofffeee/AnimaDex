

// FIX: Update Firebase import to use v8 compat syntax for User type.
import firebase from 'firebase/compat/app';
import type { UserProfile, LeaderboardEntry } from '../types';
import { dailyQuests } from '../data/quests';
import { achievements } from '../data/achievements';
import { firestore } from './firebase';

const getStorageKey = (uid: string) => `animadex-profile-${uid}`;

// --- Local Storage Fallback Functions ---

const loadProfileFromLocal = (uid: string): UserProfile | null => {
    try {
        const storedProfile = localStorage.getItem(getStorageKey(uid));
        return storedProfile ? JSON.parse(storedProfile) : null;
    } catch (error) {
        console.error("Failed to load user profile from localStorage:", error);
        return null;
    }
};

const saveProfileToLocal = (uid: string, profile: UserProfile): void => {
    try {
        localStorage.setItem(getStorageKey(uid), JSON.stringify(profile));
    } catch (error) {
        console.error("Failed to save user profile to localStorage:", error);
    }
};

const deleteProfileFromLocal = (uid: string): void => {
    try {
        localStorage.removeItem(getStorageKey(uid));
    } catch (error) {
        console.error("Failed to delete user profile from localStorage:", error);
    }
};


// --- Main Service Functions (Firestore with Local Fallback) ---

export const loadUserProfile = async (uid: string): Promise<UserProfile | null> => {
    if (!firestore) {
        return loadProfileFromLocal(uid);
    }
    try {
        const docRef = firestore.collection('users').doc(uid);
        const docSnap = await docRef.get();
        if (docSnap.exists) {
            return docSnap.data() as UserProfile;
        }
        return null;
    } catch (error) {
        console.error("Error loading user profile from Firestore:", error);
        return null;
    }
};

export const saveUserProfile = async (uid: string, profile: UserProfile): Promise<void> => {
    if (!firestore) {
        return saveProfileToLocal(uid, profile);
    }
    try {
        // Use set with merge to create or update the document
        await firestore.collection('users').doc(uid).set(profile, { merge: true });
    } catch (error) {
        console.error("Error saving user profile to Firestore:", error);
    }
};

export const deleteUserProfile = async (uid: string): Promise<void> => {
    if (!firestore) {
        return deleteProfileFromLocal(uid);
    }
    try {
        await firestore.collection('users').doc(uid).delete();
    } catch (error) {
        console.error("Error deleting user profile from Firestore:", error);
    }
}

// FIX: Use firebase.User type from the v8 compat library.
export const createInitialUserProfile = (user: firebase.User): UserProfile => {
    return {
        uid: user.uid,
        isAnonymous: user.isAnonymous,
        username: user.displayName || `user${Date.now().toString().slice(-6)}`,
        displayName: user.isAnonymous ? 'Guest' : (user.displayName || 'Explorer'),
        points: 0,
        bag: [],
        equippedAnimals: [],
        profileAnimalScientificName: undefined,
        questProgress: dailyQuests.map(q => ({
            questId: q.id,
            progress: 0,
            isCompleted: false,
            isClaimed: false,
        })),
        achievementProgress: achievements.map(a => ({
            achievementId: a.id,
            progress: 0,
        })),
    };
};

export const getLeaderboardData = async (): Promise<LeaderboardEntry[]> => {
    if (!firestore) {
        // Return empty for local mode
        return [];
    }
    try {
        const snapshot = await firestore.collection('users')
            .orderBy('points', 'desc')
            .limit(50)
            .get();

        const leaderboard: LeaderboardEntry[] = snapshot.docs.map((doc, index) => {
            const data = doc.data() as UserProfile;
            return {
                uid: data.uid,
                rank: index + 1,
                username: data.username,
                points: data.points,
            };
        });
        return leaderboard;
    } catch (error) {
        console.error("Error fetching leaderboard data:", error);
        return [];
    }
};
