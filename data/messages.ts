import type { InboxMessage } from '../types';

// FIX: Define and type the array of messages first.
// This provides a contextual type to the array literal, preventing TypeScript
// from widening the `type` property to `string` and causing a type error.
const messages: InboxMessage[] = [
    {
        id: 'msg-001',
        title: 'Welcome to Animadex!',
        body: 'Congratulations on starting your adventure! As a welcome gift, we\'ve added some points to your account to get you started.\n\nHappy exploring!',
        timestamp: new Date(Date.now() - 86400000 * 3).toISOString(), // 3 days ago
        isRead: false,
        type: 'reward',
        rewardPoints: 100,
    },
    {
        id: 'msg-002',
        title: 'New Feature: Player Profiles',
        body: 'You can now customize your player profile! Set your favorite animal as your avatar and show off your collection stats.\n\nCheck it out from the main navigation bar.',
        timestamp: new Date(Date.now() - 86400000 * 2).toISOString(), // 2 days ago
        isRead: false,
        type: 'news',
    },
    {
        id: 'msg-004',
        title: 'Challenge: The Night Owl',
        body: 'A new challenge has begun! Scan 3 nocturnal animals before the week ends to earn an exclusive badge and bonus points.',
        timestamp: new Date(Date.now() - 86400000).toISOString(), // 1 day ago
        isRead: false,
        type: 'challenge',
    },
    {
        id: 'msg-003',
        title: 'Weekly Maintenance',
        body: 'The app will undergo scheduled maintenance this Sunday at 2 AM. Service may be briefly unavailable. We appreciate your patience!',
        timestamp: new Date().toISOString(),
        isRead: true,
        type: 'system',
    },
];

export const initialMessages: InboxMessage[] = messages.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
