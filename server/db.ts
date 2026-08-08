import fs from 'fs';
import path from 'path';

export interface User {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: 'user' | 'admin';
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

// Initial default seed state
const initialData = {
  users: [
    {
      id: 'u-1',
      name: 'ABDUL MOIZ',
      email: 'moiz7521@gmail.com',
      passwordHash: 'user123', // In real app hashed, here simple demo token
      role: 'user' as const,
      avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8NXx8cHJvZmVzc2lvbmFsJTIwcHJvZmlsZXxlbnwwfHwwfHx8MA%3D%3D',
      streak: 14,
      weightKg: 72.5,
      heightCm: 178,
      fitnessGoal: 'Hypertrophy & Posture Correction',
      createdAt: '2026-07-01T10:00:00Z',
    },
    {
      id: 'u-2',
      name: 'AI',
      email: 'personalassistant@gmail.com',
      passwordHash: 'admin123',
      role: 'admin' as const,
      avatar: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8OXx8YWklMjByb2JvdHxlbnwwfHwwfHx8MA%3D%3D',
      streak: 28,
      weightKg: 25.0,
      heightCm: 168,
      fitnessGoal: 'Core Stability & Athletic Performance',
      createdAt: '2026-06-15T10:00:00Z',
    },
  ],
  plans: [
    {
      id: 'p-1',
      userId: 'u-1',
      title: '4-Week Ergonomic Alignment & Muscle Gain',
      targetGoal: 'Posture Correction & Hypertrophy',
      fitnessLevel: 'Intermediate',
      durationWeeks: 4,
      daysPerWeek: 4,
      schedule: [
        {
          day: 'Day 1',
          muscleGroup: 'Upper Back & Rear Delts (Posture Focus)',
          exercises: [
            { name: 'Face Pulls with Cable / Band', sets: 4, reps: '12-15', restSec: 60, formTip: 'Squeeze shoulder blades together at peak contraction and hold for 1 sec.' },
            { name: 'Incline Chest Supported Dumbbell Rows', sets: 4, reps: '10-12', restSec: 75, formTip: 'Keep neck aligned with spine, pull towards waist.' },
            { name: 'Wall Angels & Y-TW Raises', sets: 3, reps: '15', restSec: 45, formTip: 'Maintain flat lower back against wall throughout motion.' },
          ]
        },
        {
          day: 'Day 2',
          muscleGroup: 'Core Stability & Posterior Chain',
          exercises: [
            { name: 'Romanian Deadlifts', sets: 4, reps: '8-10', restSec: 90, formTip: 'Hinge at hips, keep bar close to shins, preserve natural lumbar curve.' },
            { name: 'Dead Bugs with Isometric Press', sets: 3, reps: '12 per side', restSec: 45, formTip: 'Press lumbar spine into floor, reach opposite limbs slowly.' },
            { name: 'Bird-Dog Holding 3s', sets: 3, reps: '10 per side', restSec: 45, formTip: 'Avoid rotating hips at top extension.' },
          ]
        },
        {
          day: 'Day 3',
          muscleGroup: 'Chest, Shoulders & Scapular Control',
          exercises: [
            { name: 'Incline Dumbbell Bench Press', sets: 4, reps: '10', restSec: 90, formTip: 'Retract scapula before driving weight upward.' },
            { name: 'Scapular Push-ups', sets: 3, reps: '15', restSec: 45, formTip: 'Keep arms straight, isolate motion purely to shoulder blades.' },
            { name: 'Overhead Press with Dumbbells', sets: 3, reps: '10-12', restSec: 75, formTip: 'Tighten glutes and core to avoid excessive back arch.' }
          ]
        },
        {
          day: 'Day 4',
          muscleGroup: 'Lower Body & Hip Decompression',
          exercises: [
            { name: 'Goblet Squats', sets: 4, reps: '10-12', restSec: 90, formTip: 'Keep chest upright, push knees outwards over toes.' },
            { name: 'Single-Leg Glute Bridges', sets: 3, reps: '12 per leg', restSec: 60, formTip: 'Drive through heels, squeeze glute at peak.' },
            { name: 'Couch Stretch (Hip Flexor Decompression)', sets: 3, reps: '45 sec hold', restSec: 30, formTip: 'Crucial for relieving forward pelvic tilt from sitting.' }
          ]
        }
      ],
      nutritionTips: [
        'Maintain 1.8g - 2.2g of protein per kg body weight for tissue repair.',
        'Hydrate with at least 3L of water daily, especially during posture alignment sessions.',
        'Incorporate magnesium-rich foods (spinach, almonds, dark chocolate) to reduce shoulder tension.'
      ],
      createdAt: '2026-08-01T12:00:00Z'
    }
  ],
  progress: [
    { id: 'prog-1', userId: 'u-1', date: '2026-08-02', weightKg: 73.2, bodyFatPct: 16.5, workoutCompleted: true, workoutTitle: 'Upper Back & Rear Delts', caloriesBurned: 420, postureScore: 82, notes: 'Felt great shoulder blade engagement.' },
    { id: 'prog-2', userId: 'u-1', date: '2026-08-03', weightKg: 73.0, bodyFatPct: 16.4, workoutCompleted: true, workoutTitle: 'Core & Posterior Chain', caloriesBurned: 390, postureScore: 84, notes: 'Better hip alignment during Romanian Deadlifts.' },
    { id: 'prog-3', userId: 'u-1', date: '2026-08-04', weightKg: 72.8, bodyFatPct: 16.3, workoutCompleted: false, workoutTitle: 'Rest & Mobility', caloriesBurned: 150, postureScore: 85, notes: 'Focused on 15 min neck and chest stretch.' },
    { id: 'prog-4', userId: 'u-1', date: '2026-08-05', weightKg: 72.7, bodyFatPct: 16.2, workoutCompleted: true, workoutTitle: 'Chest & Scapular Control', caloriesBurned: 410, postureScore: 88, notes: 'Scapular pushups helped neck strain.' },
    { id: 'prog-5', userId: 'u-1', date: '2026-08-06', weightKg: 72.6, bodyFatPct: 16.1, workoutCompleted: true, workoutTitle: 'Lower Body & Hip Decompression', caloriesBurned: 480, postureScore: 89, notes: 'Hip flexor stretch removed lumbar ache.' },
    { id: 'prog-6', userId: 'u-1', date: '2026-08-07', weightKg: 72.5, bodyFatPct: 16.0, workoutCompleted: true, workoutTitle: 'Posture Real-Time Analysis', caloriesBurned: 350, postureScore: 92, notes: 'Achieved 92% real-time posture alignment score!' },
  ],
  chatLogs: [
    { id: 'chat-1', userId: 'u-1', userName: 'Alex Morgan', userRole: 'user', question: 'How can I fix forward head posture while working at my desk?', answer: 'Perform Chin Tucks (3x10 reps daily) and lengthen upper traps. Adjust monitor height to eye level and keep shoulders resting back.', model: 'gemini-3.6-flash', timestamp: '2026-08-07T14:22:00Z', latencyMs: 380 },
    { id: 'chat-2', userId: 'u-1', userName: 'Alex Morgan', userRole: 'user', question: 'What is the most effective exercise for rounded shoulders?', answer: 'Face Pulls with external rotation and Wall Angels. Focus on scapular retraction and strengthening the lower traps.', model: 'gemini-3.6-flash', timestamp: '2026-08-07T16:05:00Z', latencyMs: 410 }
  ],
  adminLogs: [
    { id: 'alog-1', adminId: 'u-2', adminName: 'Sarah Connor', action: 'SYSTEM_INIT', details: 'AI Fitness Platform database initialized with Gemini 3.6 Flash integration', timestamp: '2026-08-01T08:00:00Z' },
    { id: 'alog-2', adminId: 'u-2', adminName: 'Sarah Connor', action: 'PROMPT_UPDATE', details: 'Optimized To-The-Point Coach Bot prompt instructions', timestamp: '2026-08-05T11:30:00Z' }
  ],
  prompts: [
    {
      id: 'p-cfg-1',
      key: 'workout_generator' as const,
      name: 'Personalized Workout Plan Generator',
      description: 'Generates structured multi-week exercise programs with sets, reps, form cues, and biomechanical posture recommendations.',
      systemPrompt: 'You are an elite Strength & Conditioning Specialist and Biomechanics Coach. Create a precise, scientifically structured workout plan based on the user goals, fitness level, available equipment, and posture corrections. Output clean structured JSON matching the requested schema.',
      temperature: 0.7,
      maxTokens: 2048,
      updatedAt: '2026-08-01T08:00:00Z'
    },
    {
      id: 'p-cfg-2',
      key: 'posture_evaluator' as const,
      name: 'Posture Vision & Biomechanics Evaluator',
      description: 'Analyzes user uploaded photos or posture landmark metrics to identify spinal alignment, forward head angle, shoulder tilt, and corrective fixes.',
      systemPrompt: 'You are a Clinical Posture Specialist and Ergonomist. Evaluate the posture image or biomechanical metrics provided. Deliver a concise analysis highlighting forward head posture, kyphosis, rounded shoulders, or pelvic tilt, along with a Posture Score (0-100) and 3 targeted corrective exercises.',
      temperature: 0.4,
      maxTokens: 1024,
      updatedAt: '2026-08-01T08:00:00Z'
    },
    {
      id: 'p-cfg-3',
      key: 'bot_coach' as const,
      name: 'To-The-Point AI Coach Bot',
      description: 'Responds instantly to user fitness, workout, nutrition, and recovery questions with direct, concise, zero-fluff answers.',
      systemPrompt: 'You are AI Fitness Coach, an expert in kinesiology and training. ANSWER TO THE POINT. Be clear, direct, actionable, and maximum 3-4 sentences or bullet points. No unnecessary fluff or preamble.',
      temperature: 0.5,
      maxTokens: 512,
      updatedAt: '2026-08-05T11:30:00Z'
    }
  ]
};

class DBStore {
  private data = initialData;

  public getUsers(): User[] {
    return this.data.users;
  }

  public getUserById(id: string): User | undefined {
    return this.data.users.find(u => u.id === id);
  }

  public getUserByEmail(email: string): User | undefined {
    return this.data.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  }

  public createUser(user: Omit<User, 'id' | 'createdAt' | 'streak'>): User {
    const newUser: User = {
      ...user,
      id: `u-${Date.now()}`,
      streak: 1,
      createdAt: new Date().toISOString(),
    };
    this.data.users.push(newUser);
    return newUser;
  }

  public updateUserRole(id: string, role: 'user' | 'admin'): User | undefined {
    const user = this.getUserById(id);
    if (user) {
      user.role = role;
    }
    return user;
  }

  public getPlans(userId?: string): WorkoutPlan[] {
    if (userId) {
      return this.data.plans.filter(p => p.userId === userId);
    }
    return this.data.plans;
  }

  public createPlan(plan: Omit<WorkoutPlan, 'id' | 'createdAt'>): WorkoutPlan {
    const newPlan: WorkoutPlan = {
      ...plan,
      id: `p-${Date.now()}`,
      createdAt: new Date().toISOString()
    };
    this.data.plans.unshift(newPlan);
    return newPlan;
  }

  public getProgress(userId: string): ProgressLog[] {
    return this.data.progress.filter(p => p.userId === userId);
  }

  public addProgress(log: Omit<ProgressLog, 'id'>): ProgressLog {
    const newLog: ProgressLog = {
      ...log,
      id: `prog-${Date.now()}`
    };
    this.data.progress.push(newLog);

    // Update user streak if workout completed
    const user = this.getUserById(log.userId);
    if (user && log.workoutCompleted) {
      user.streak += 1;
      if (log.weightKg > 0) user.weightKg = log.weightKg;
    }

    return newLog;
  }

  public getChatLogs(): ChatLog[] {
    return this.data.chatLogs;
  }

  public addChatLog(log: Omit<ChatLog, 'id'>): ChatLog {
    const newLog: ChatLog = {
      ...log,
      id: `chat-${Date.now()}`
    };
    this.data.chatLogs.unshift(newLog);
    return newLog;
  }

  public getAdminLogs(): AdminLog[] {
    return this.data.adminLogs;
  }

  public addAdminLog(adminId: string, adminName: string, action: string, details: string): AdminLog {
    const newLog: AdminLog = {
      id: `alog-${Date.now()}`,
      adminId,
      adminName,
      action,
      details,
      timestamp: new Date().toISOString()
    };
    this.data.adminLogs.unshift(newLog);
    return newLog;
  }

  public getPrompts(): PromptConfig[] {
    return this.data.prompts;
  }

  public getPromptByKey(key: string): PromptConfig | undefined {
    return this.data.prompts.find(p => p.key === key);
  }

  public updatePrompt(key: string, systemPrompt: string, temperature: number, maxTokens: number): PromptConfig | undefined {
    const prompt = this.getPromptByKey(key);
    if (prompt) {
      prompt.systemPrompt = systemPrompt;
      prompt.temperature = temperature;
      prompt.maxTokens = maxTokens;
      prompt.updatedAt = new Date().toISOString();
    }
    return prompt;
  }

  public getAdminStats() {
    return {
      totalUsers: this.data.users.length,
      activePlans: this.data.plans.length,
      totalChatQueries: this.data.chatLogs.length,
      avgPostureScore: Math.round(this.data.progress.reduce((acc, curr) => acc + curr.postureScore, 0) / (this.data.progress.length || 1)),
      completedWorkoutsThisWeek: this.data.progress.filter(p => p.workoutCompleted).length
    };
  }
}

export const db = new DBStore();
