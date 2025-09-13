

import React from 'react';
import {
  BronzeIcon, SilverIcon, GoldIcon, PlatinumIcon, DiamondIcon,
  MasterIcon, GrandmasterIcon, LegendIcon, MythicIcon, AscendantIcon
} from '../components/icons';

export interface League {
  name: string;
  minPoints: number;
  maxPoints: number;
  Icon: React.FC<React.SVGProps<SVGSVGElement>>;
}

export const leagues: League[] = [
  { name: 'Bronze', minPoints: 0, maxPoints: 249, Icon: BronzeIcon },
  { name: 'Silver', minPoints: 250, maxPoints: 999, Icon: SilverIcon },
  { name: 'Gold', minPoints: 1000, maxPoints: 2499, Icon: GoldIcon },
  { name: 'Platinum', minPoints: 2500, maxPoints: 4999, Icon: PlatinumIcon },
  { name: 'Diamond', minPoints: 5000, maxPoints: 9999, Icon: DiamondIcon },
  { name: 'Master', minPoints: 10000, maxPoints: 19999, Icon: MasterIcon },
  { name: 'Grandmaster', minPoints: 20000, maxPoints: 34999, Icon: GrandmasterIcon },
  { name: 'Legend', minPoints: 35000, maxPoints: 49999, Icon: LegendIcon },
  { name: 'Mythic', minPoints: 50000, maxPoints: 74999, Icon: MythicIcon },
  { name: 'Ascendant', minPoints: 75000, maxPoints: Infinity, Icon: AscendantIcon },
];

export const getLeagueForPoints = (points: number): League => {
  return [...leagues].reverse().find(l => points >= l.minPoints) || leagues[0];
};

export const getLeagueInfo = (points: number) => {
    const currentLeagueIndex = leagues.findIndex(l => points >= l.minPoints && points <= l.maxPoints);
    const currentLeague = leagues[currentLeagueIndex] || leagues[leagues.length - 1];
    const nextLeague = currentLeagueIndex < leagues.length - 1 ? leagues[currentLeagueIndex + 1] : null;

    let progressPercent = 0;
    if (nextLeague) {
        const pointsInLeague = points - currentLeague.minPoints;
        const leagueRange = nextLeague.minPoints - currentLeague.minPoints;
        progressPercent = leagueRange > 0 ? (pointsInLeague / leagueRange) * 100 : 100;
    } else {
        progressPercent = 100; // Maxed out
    }
    
    return {
        currentLeague,
        nextLeague,
        progressPercent: Math.min(100, progressPercent),
    };
};
