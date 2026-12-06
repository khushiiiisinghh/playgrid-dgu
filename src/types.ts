export type Sport =
  | 'Cricket'
  | 'Football'
  | 'Badminton'
  | 'Basketball'
  | 'Volleyball'
  | 'Table Tennis';

export type SkillLevel = 'Beginner' | 'Intermediate' | 'Competitive';

export type PlayWindow = 'Free Periods' | 'Evenings' | 'Weekends';

export interface UserAccount {
  id: string;
  email: string;
  password: string;
  displayName: string;
  preferredSports: Sport[];
  skillLevel: SkillLevel;
  playWindows: PlayWindow[];
  totpEnabled: boolean;
  totpSecret: string;
}

export interface RosterPlayer {
  id: string;
  name: string;
  skill: SkillLevel;
}

export interface SportGame {
  id: string;
  sport: Sport;
  skillLevel: SkillLevel;
  timeWindow: PlayWindow;
  dateTimeLabel: string;
  location: string;
  totalPlayers: number;
  roster: RosterPlayer[];
  hostId: string;
  hostName: string;
  note: string;
  createdAt: number;
}

export interface PilotFeedback {
  id: string;
  userEmail: string;
  rating: number;
  wouldUseAgain: 'Yes, definitely' | 'Maybe' | 'No';
  comment: string;
  timestamp: string;
}
