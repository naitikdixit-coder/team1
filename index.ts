export interface Option {
  label: string;
  value: string;
  icon?: React.ComponentType<{ className?: string }>;
  withCount?: boolean;
}

export type UserRole = 'user' | 'admin';
export type SkillType = 'teach' | 'learn';
export type SkillCategory = 
  | 'coding'
  | 'design'
  | 'marketing'
  | 'music'
  | 'finance'
  | 'language'
  | 'writing'
  | 'photography'
  | 'cooking'
  | 'fitness'
  | 'other';

export type SessionStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';
export type LocationType = 'online' | 'on_campus';
export type TransactionType = 'earn' | 'spend';

export interface Profile {
  id: string;
  email: string;
  username: string;
  avatar: string | null;
  bio: string | null;
  time_credits: number;
  role: UserRole;
  created_at: string;
  updated_at: string;
}

export interface Skill {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  category: SkillCategory;
  type: SkillType;
  image: string | null;
  created_at: string;
  updated_at: string;
  user?: Profile;
}

export interface Session {
  id: string;
  teacher_id: string;
  learner_id: string;
  skill_id: string;
  start_time: string;
  end_time: string;
  duration: number;
  status: SessionStatus;
  location_type: LocationType;
  location_details: string | null;
  created_at: string;
  updated_at: string;
  teacher?: Profile;
  learner?: Profile;
  skill?: Skill;
}

export interface Rating {
  id: string;
  session_id: string;
  rater_id: string;
  rated_id: string;
  rating: number;
  feedback: string | null;
  created_at: string;
  session?: Session;
  rater?: Profile;
  rated?: Profile;
}

export interface Transaction {
  id: string;
  from_user_id: string | null;
  to_user_id: string | null;
  session_id: string | null;
  amount: number;
  type: TransactionType;
  created_at: string;
  from_user?: Profile;
  to_user?: Profile;
  session?: Session;
}

export interface SkillWithUser extends Skill {
  user: Profile;
}

export interface SessionWithDetails extends Session {
  teacher: Profile;
  learner: Profile;
  skill: Skill;
}

export interface RatingWithDetails extends Rating {
  session: Session;
  rater: Profile;
  rated: Profile;
}

