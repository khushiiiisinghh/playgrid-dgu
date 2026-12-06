import { PlayWindow, SkillLevel, Sport, SportGame } from '../types';

export const SPORTS: Sport[] = [
  'Cricket',
  'Football',
  'Badminton',
  'Basketball',
  'Volleyball',
  'Table Tennis',
];

export const SKILLS: SkillLevel[] = ['Beginner', 'Intermediate', 'Competitive'];

export const WINDOWS: PlayWindow[] = ['Free Periods', 'Evenings', 'Weekends'];

export const CAMPUS_VENUES: string[] = [
  'DGU Main Ground',
  'DGU Indoor Badminton Court 2',
  'DGU Cricket Nets & Pitch',
  'DGU Hoops Court (Near Hostel B)',
  'DGU Student Activity TT Room',
  'DGU Volleyball Sand Court',
];

export const STORAGE_KEYS = {
  ACCOUNTS: 'playgrid_dgu_accounts_v1',
  SESSION: 'playgrid_dgu_session_v1',
  GAMES: 'playgrid_dgu_games_v1',
  FEEDBACK: 'playgrid_dgu_feedback_v1',
};

export const INITIAL_GAMES: SportGame[] = [
  {
    id: 'g-1',
    sport: 'Football',
    skillLevel: 'Intermediate',
    timeWindow: 'Evenings',
    dateTimeLabel: 'Today, 5:15 PM (Evening)',
    location: 'DGU Main Ground',
    totalPlayers: 10,
    roster: [
      { id: 'u1', name: 'Aarav Sharma (BBA)', skill: 'Intermediate' },
      { id: 'u2', name: 'Rohan Verma', skill: 'Competitive' },
      { id: 'u3', name: 'Kabir Negi', skill: 'Intermediate' },
      { id: 'u4', name: 'Devansh Joshi', skill: 'Intermediate' },
      { id: 'u5', name: 'Ishaan Rawat', skill: 'Beginner' },
      { id: 'u6', name: 'Yash Bisht', skill: 'Intermediate' },
      { id: 'u7', name: 'Aditya Pant', skill: 'Intermediate' },
      { id: 'u8', name: 'Nikhil Rana', skill: 'Intermediate' },
    ],
    hostId: 'u1',
    hostName: 'Aarav Sharma',
    note: 'Need 2 more players for a fast 5v5 turf match after classes.',
    createdAt: Date.now() - 3600000,
  },
  {
    id: 'g-2',
    sport: 'Badminton',
    skillLevel: 'Beginner',
    timeWindow: 'Free Periods',
    dateTimeLabel: 'Tomorrow, 1:30 PM (Free Period)',
    location: 'DGU Indoor Badminton Court 2',
    totalPlayers: 4,
    roster: [
      { id: 'u9', name: 'Ananya Gupta (MBA)', skill: 'Beginner' },
      { id: 'u10', name: 'Sneha Tiwari', skill: 'Intermediate' },
      { id: 'u11', name: 'Priya Kandpal', skill: 'Beginner' },
    ],
    hostId: 'u9',
    hostName: 'Ananya Gupta',
    note: 'Casual doubles rally during lunch break. Extra rackets available.',
    createdAt: Date.now() - 1800000,
  },
  {
    id: 'g-3',
    sport: 'Cricket',
    skillLevel: 'Competitive',
    timeWindow: 'Weekends',
    dateTimeLabel: 'Saturday, 7:30 AM (Weekend)',
    location: 'DGU Cricket Nets & Pitch',
    totalPlayers: 12,
    roster: [
      { id: 'u12', name: 'Vikramaditya Singh', skill: 'Competitive' },
      { id: 'u13', name: 'Harshvardhan Chauhan', skill: 'Competitive' },
      { id: 'u14', name: 'Siddharth Semwal', skill: 'Intermediate' },
      { id: 'u15', name: 'Kunal Thapa', skill: 'Competitive' },
      { id: 'u16', name: 'Manish Pokhriyal', skill: 'Competitive' },
      { id: 'u17', name: 'Abhishek Gusain', skill: 'Intermediate' },
      { id: 'u18', name: 'Tushar Mehra', skill: 'Competitive' },
      { id: 'u19', name: 'Pranav Nautiyal', skill: 'Competitive' },
      { id: 'u20', name: 'Ritwik Uniyal', skill: 'Intermediate' },
    ],
    hostId: 'u12',
    hostName: 'Vikramaditya Singh',
    note: '6v6 box rules tennis ball match. Need 3 bowlers or all-rounders.',
    createdAt: Date.now() - 900000,
  },
  {
    id: 'g-4',
    sport: 'Basketball',
    skillLevel: 'Intermediate',
    timeWindow: 'Evenings',
    dateTimeLabel: 'Today, 6:00 PM (Evening)',
    location: 'DGU Hoops Court (Near Hostel B)',
    totalPlayers: 6,
    roster: [
      { id: 'u21', name: 'Arjun Bhandari', skill: 'Intermediate' },
      { id: 'u22', name: 'Sameer Khan', skill: 'Competitive' },
      { id: 'u23', name: 'Varun Joshi', skill: 'Intermediate' },
      { id: 'u24', name: 'Chirag Arora', skill: 'Intermediate' },
      { id: 'u25', name: 'Lakshya Bora', skill: 'Beginner' },
    ],
    hostId: 'u21',
    hostName: 'Arjun Bhandari',
    note: '3v3 half-court run. One spot remaining.',
    createdAt: Date.now() - 400000,
  },
];
