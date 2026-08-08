export type UserRole = 'user' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar: string;
  streak: number;
  weightKg: number;
  heightCm: number;
  fitnessGoal: string;
  createdAt: string;
}

export interface Exercise {
  name: string;
  sets: number;
  reps: string;
  restSec: number;
  formTip: string;
}

export interface DaySchedule {
  day: string;
  muscleGroup: string;
  exercises: Exercise[];
}

export interface WorkoutPlan {
  id: string;
  userId: string;
  title: string;
  targetGoal: string;
  fitnessLevel: string;
  durationWeeks: number;
  daysPerWeek: number;
  schedule: DaySchedule[];
  nutritionTips: string[];
  createdAt: string;
}

export interface ProgressLog {
  id: string;
  userId: string;
  date: string;
  weightKg: number;
  bodyFatPct: number;
  workoutCompleted: boolean;
  workoutTitle: string;
  caloriesBurned: number;
  postureScore: number;
  notes: string;
}

export interface PostureEvaluation {
  postureScore: number;
  summary: string;
  headAlignment?: string;
  shoulderSymmetry?: string;
  spineSpineStatus?: string;
  muscleImbalances: string[];
  correctiveExercises: Array<{
    name: string;
    setsReps: string;
    benefit: string;
  }>;
}

export interface ChatLog {
  id: string;
  userId: string;
  userName: string;
  userRole: string;
  question: string;
  answer: string;
  model: string;
  timestamp: string;
  latencyMs: number;
}

export interface AdminLog {
  id: string;
  adminId: string;
  adminName: string;
  action: string;
  details: string;
  timestamp: string;
}

export interface PromptConfig {
  id: string;
  key: 'workout_generator' | 'posture_evaluator' | 'bot_coach';
  name: string;
  description: string;
  systemPrompt: string;
  temperature: number;
  maxTokens: number;
  updatedAt: string;
}

export interface AdminStats {
  totalUsers: number;
  activePlans: number;
  totalChatQueries: number;
  avgPostureScore: number;
  completedWorkoutsThisWeek: number;
}
