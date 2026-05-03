export enum SessionStatus {
  PENDING = 'pending',
  ACCEPTED = 'accepted',
  COMPLETED = 'completed',
  REJECTED = 'rejected',
}

export enum SkillLevel {
  BEGINNER = 'Beginner',
  INTERMEDIATE = 'Intermediate',
  ADVANCED = 'Advanced',
}

export const SKILL_LEVEL_COSTS: Record<SkillLevel, number> = {
  [SkillLevel.BEGINNER]: 1,
  [SkillLevel.INTERMEDIATE]: 2,
  [SkillLevel.ADVANCED]: 3,
};

export interface Skill {
  name: string;
  level: SkillLevel;
  isVerified?: boolean;
  verificationType?: 'test' | 'certificate';
}

export interface TestQuestion {
  question: string;
  options: string[];
  correctAnswer: number; // Index of correct option
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  bio: string;
  teachSkills: Skill[];
  learnSkills: Skill[];
  credits: number;
  createdAt: string;
}

export interface Match {
  userId: string;
  name: string;
  skill: string;
  level: SkillLevel;
  credits: number;
  explanation: string;
  matchScore: number;
}

export interface Session {
  id: string;
  learnerId: string;
  teacherId: string;
  skill: string;
  level: SkillLevel;
  credits: number;
  status: SessionStatus;
  createdAt: string;
  updatedAt: string;
}

export interface RoadmapItem {
  day: number;
  task: string;
  resources: string[];
  practice: string;
}

export interface Roadmap {
  id: string;
  userId: string;
  skill: string;
  plan: RoadmapItem[];
  createdAt: string;
}
