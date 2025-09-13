
import type { DailyQuest } from '../types';

export const dailyQuests: DailyQuest[] = [
    {
        id: 'scan-3-animals',
        title: 'Novice Explorer',
        description: 'Scan any 3 animals.',
        metric: 'totalScans',
        goal: 3,
        reward: 50,
    },
    {
        id: 'find-1-rare',
        title: 'Rare Find',
        description: 'Find a creature of Rare rarity.',
        metric: 'rarity',
        target: 'Rare',
        goal: 1,
        reward: 150,
    },
    {
        id: 'scan-1-water',
        title: 'Aquatic Observer',
        description: 'Scan an animal of the Water type.',
        metric: 'type',
        target: 'Water',
        goal: 1,
        reward: 75,
    },
     {
        id: 'scan-5-animals',
        title: 'Seasoned Adventurer',
        description: 'Scan a total of 5 animals.',
        metric: 'totalScans',
        goal: 5,
        reward: 100,
    },
];
