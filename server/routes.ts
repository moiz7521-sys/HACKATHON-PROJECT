import express, { Response } from 'express';
import { db } from './db.ts';
import { generateToken, authenticateToken, requireAdmin, AuthRequest } from './auth.ts';
import { generateWorkoutPlanAI, evaluatePostureAI, chatCoachAI } from './ai.ts';

export const apiRouter = express.Router();

// Json body parser middleware configured in main server

// Authentication
apiRouter.post('/auth/login', (req, res) => {
  const { email, password } = req.body;
  if (!email) {
    return res.status(400).json({ error: 'Email is required' });
  }

  let user = db.getUserByEmail(email);
  if (!user) {
    // Demo auto-signup if unknown email or predefined login buttons
    const isAdmin = email.includes('admin');
    user = db.createUser({
      name: email.split('@')[0].replace('.', ' '),
      email: email,
      passwordHash: password || '123456',
      role: isAdmin ? 'admin' : 'user',
      avatar: isAdmin 
        ? 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8NXx8cHJvZmVzc2lvbmFsJTIwcHJvZmlsZXxlbnwwfHwwfHx8MA%3D%3D'
        : 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8OXx8YWklMjByb2JvdHxlbnwwfHwwfHx8MA%3D%3D',
      weightKg: 70,
      heightCm: 175,
      fitnessGoal: 'Posture Alignment & Muscle Tone',
    });
  }

  const token = generateToken(user);
  res.json({
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      avatar: user.avatar,
      streak: user.streak,
      weightKg: user.weightKg,
      heightCm: user.heightCm,
      fitnessGoal: user.fitnessGoal,
    }
  });
});

apiRouter.post('/auth/register', (req, res) => {
  const { name, email, password, role, weightKg, heightCm, fitnessGoal } = req.body;
  if (!email || !name) {
    return res.status(400).json({ error: 'Name and Email are required' });
  }

  if (db.getUserByEmail(email)) {
    return res.status(400).json({ error: 'User with this email already exists' });
  }

  const user = db.createUser({
    name,
    email,
    passwordHash: password || '123456',
    role: role === 'admin' ? 'admin' : 'user',
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
    weightKg: Number(weightKg) || 70,
    heightCm: Number(heightCm) || 175,
    fitnessGoal: fitnessGoal || 'Posture & Functional Strength',
  });

  const token = generateToken(user);
  res.json({ token, user });
});

apiRouter.get('/auth/me', authenticateToken, (req: AuthRequest, res: Response) => {
  res.json({ user: req.user });
});

// User Dashboard Data
apiRouter.get('/user/dashboard', authenticateToken, (req: AuthRequest, res: Response) => {
  const userId = req.user!.id;
  const plans = db.getPlans(userId);
  const progressLogs = db.getProgress(userId);
  const activePlan = plans[0] || db.getPlans()[0];

  const totalWorkouts = progressLogs.filter(p => p.workoutCompleted).length;
  const avgPostureScore = progressLogs.length > 0
    ? Math.round(progressLogs.reduce((acc, c) => acc + (c.postureScore || 80), 0) / progressLogs.length)
    : 85;

  res.json({
    user: req.user,
    activePlan,
    recentPlans: plans,
    progressLogs,
    stats: {
      streakDays: req.user!.streak,
      totalWorkouts,
      avgPostureScore,
      currentWeightKg: req.user!.weightKg,
      heightCm: req.user!.heightCm,
    }
  });
});

apiRouter.post('/user/progress', authenticateToken, (req: AuthRequest, res: Response) => {
  const userId = req.user!.id;
  const { weightKg, bodyFatPct, workoutCompleted, workoutTitle, caloriesBurned, postureScore, notes } = req.body;

  const newLog = db.addProgress({
    userId,
    date: new Date().toISOString().split('T')[0],
    weightKg: Number(weightKg) || req.user!.weightKg,
    bodyFatPct: Number(bodyFatPct) || 16,
    workoutCompleted: Boolean(workoutCompleted),
    workoutTitle: workoutTitle || 'Personal Workout Session',
    caloriesBurned: Number(caloriesBurned) || 350,
    postureScore: Number(postureScore) || 85,
    notes: notes || ''
  });

  // Emit real-time event via socket (attached to app)
  const io = req.app.get('io');
  if (io) {
    io.emit('live_tracking_update', {
      type: 'WORKOUT_LOGGED',
      userName: req.user!.name,
      workoutTitle: newLog.workoutTitle,
      postureScore: newLog.postureScore,
      timestamp: new Date().toISOString()
    });
  }

  res.json({ progressLog: newLog, updatedUser: db.getUserById(userId) });
});

apiRouter.get('/user/plans', authenticateToken, (req: AuthRequest, res: Response) => {
  const userId = req.user!.id;
  const userPlans = db.getPlans(userId);
  res.json({ plans: userPlans });
});

// AI Workouts & Posture
apiRouter.post('/ai/workout-plan', authenticateToken, async (req: AuthRequest, res: Response) => {
  const userId = req.user!.id;
  const { goal, fitnessLevel, durationWeeks, daysPerWeek, equipment, postureFocus, medicalNotes } = req.body;

  const aiPlan = await generateWorkoutPlanAI({
    goal: goal || 'Posture & Lean Muscle',
    fitnessLevel: fitnessLevel || 'Intermediate',
    durationWeeks: Number(durationWeeks) || 4,
    daysPerWeek: Number(daysPerWeek) || 4,
    equipment: equipment || 'Dumbbells & Resistance Bands',
    postureFocus: postureFocus || 'Forward Head & Rounded Shoulders Correction',
    medicalNotes
  });

  const savedPlan = db.createPlan({
    userId,
    title: aiPlan.title,
    targetGoal: aiPlan.targetGoal || goal,
    fitnessLevel: aiPlan.fitnessLevel || fitnessLevel,
    durationWeeks: aiPlan.durationWeeks || Number(durationWeeks) || 4,
    daysPerWeek: aiPlan.daysPerWeek || Number(daysPerWeek) || 4,
    schedule: aiPlan.schedule,
    nutritionTips: aiPlan.nutritionTips
  });

  res.json({ plan: savedPlan });
});

apiRouter.post('/ai/posture-eval', authenticateToken, async (req: AuthRequest, res: Response) => {
  const { imageBase64, mimeType, landmarkMetrics } = req.body;

  const evaluation = await evaluatePostureAI(imageBase64, mimeType, landmarkMetrics);

  // Auto save progress score log
  if (req.user) {
    db.addProgress({
      userId: req.user.id,
      date: new Date().toISOString().split('T')[0],
      weightKg: req.user.weightKg,
      bodyFatPct: 16,
      workoutCompleted: false,
      workoutTitle: 'Real-time Posture Analysis',
      caloriesBurned: 50,
      postureScore: evaluation.postureScore || 85,
      notes: evaluation.summary || 'Posture evaluation'
    });
  }

  res.json({ evaluation });
});

apiRouter.post('/ai/chat', authenticateToken, async (req: AuthRequest, res: Response) => {
  const { question, history } = req.body;
  if (!question) {
    return res.status(400).json({ error: 'Question is required' });
  }

  const startTime = Date.now();
  const answer = await chatCoachAI(question, history || []);
  const latencyMs = Date.now() - startTime;

  // Log to DB
  const chatLog = db.addChatLog({
    userId: req.user!.id,
    userName: req.user!.name,
    userRole: req.user!.role,
    question,
    answer,
    model: 'gemini-3.6-flash',
    timestamp: new Date().toISOString(),
    latencyMs
  });

  // Emit real-time chat sync
  const io = req.app.get('io');
  if (io) {
    io.emit('chat_message_broadcast', {
      chatLog
    });
  }

  res.json({ answer, chatLog });
});

// Admin Panel Routes
apiRouter.get('/admin/users', authenticateToken, requireAdmin, (req: AuthRequest, res: Response) => {
  res.json({ users: db.getUsers() });
});

apiRouter.patch('/admin/users/:id/role', authenticateToken, requireAdmin, (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const { role } = req.body;
  if (role !== 'user' && role !== 'admin') {
    return res.status(400).json({ error: 'Invalid role' });
  }

  const updatedUser = db.updateUserRole(id, role);
  if (!updatedUser) {
    return res.status(404).json({ error: 'User not found' });
  }

  db.addAdminLog(
    req.user!.id,
    req.user!.name,
    'USER_ROLE_CHANGE',
    `Updated role for user ${updatedUser.name} (${updatedUser.email}) to ${role}`
  );

  res.json({ user: updatedUser });
});

apiRouter.get('/admin/stats', authenticateToken, requireAdmin, (req: AuthRequest, res: Response) => {
  res.json({ stats: db.getAdminStats() });
});

apiRouter.get('/admin/chat-logs', authenticateToken, requireAdmin, (req: AuthRequest, res: Response) => {
  res.json({ chatLogs: db.getChatLogs() });
});

apiRouter.get('/admin/admin-logs', authenticateToken, requireAdmin, (req: AuthRequest, res: Response) => {
  res.json({ adminLogs: db.getAdminLogs() });
});

apiRouter.get('/admin/prompts', authenticateToken, requireAdmin, (req: AuthRequest, res: Response) => {
  res.json({ prompts: db.getPrompts() });
});

apiRouter.put('/admin/prompts/:key', authenticateToken, requireAdmin, (req: AuthRequest, res: Response) => {
  const { key } = req.params;
  const { systemPrompt, temperature, maxTokens } = req.body;

  const updated = db.updatePrompt(key, systemPrompt, Number(temperature) || 0.7, Number(maxTokens) || 1024);
  if (!updated) {
    return res.status(404).json({ error: 'Prompt configuration not found' });
  }

  db.addAdminLog(
    req.user!.id,
    req.user!.name,
    'PROMPT_CONFIG_UPDATE',
    `Updated system prompt instructions for '${updated.name}' (${key})`
  );

  res.json({ prompt: updated });
});
