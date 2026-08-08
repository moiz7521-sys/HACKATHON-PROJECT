import React, { useEffect, useState } from 'react';
import { 
  Flame, 
  TrendingUp, 
  Award, 
  CheckCircle2, 
  Calendar, 
  Dumbbell, 
  PlusCircle, 
  Activity, 
  Sparkles, 
  ArrowUpRight, 
  Clock, 
  ShieldCheck,
  ChevronRight,
  Info
} from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { WorkoutPlan, ProgressLog } from '../types';

interface DashboardData {
  activePlan: WorkoutPlan | null;
  progressLogs: ProgressLog[];
  stats: {
    streakDays: number;
    totalWorkouts: number;
    avgPostureScore: number;
    currentWeightKg: number;
    heightCm: number;
  };
}

export const UserDashboard: React.FC<{ onNavigateToGenerator: () => void; onNavigateToPosture: () => void }> = ({
  onNavigateToGenerator,
  onNavigateToPosture
}) => {
  const { user, token } = useAuth();
  const { liveEvents } = useSocket();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedDayIndex, setSelectedDayIndex] = useState<number>(0);
  const [isLogModalOpen, setIsLogModalOpen] = useState<boolean>(false);

  // Form state for logging progress
  const [workoutTitle, setWorkoutTitle] = useState('Upper Body & Posture Focus');
  const [weightKg, setWeightKg] = useState(user?.weightKg || 72.5);
  const [postureScore, setPostureScore] = useState(88);
  const [caloriesBurned, setCaloriesBurned] = useState(420);
  const [notes, setNotes] = useState('');

  const fetchDashboard = async () => {
    try {
      const res = await fetch('/api/user/dashboard', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const json = await res.json();
        setData(json);
      }
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, [token]);

  const handleLogProgress = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/user/progress', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          weightKg,
          bodyFatPct: 16.2,
          workoutCompleted: true,
          workoutTitle,
          caloriesBurned,
          postureScore,
          notes
        })
      });

      if (res.ok) {
        setIsLogModalOpen(false);
        fetchDashboard();
      }
    } catch (err) {
      console.error('Error logging workout:', err);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center gap-3">
        <div className="w-12 h-12 border-4 border-emerald-500/20 border-t-emerald-500 rounded-full animate-spin" />
        <p className="text-slate-400 text-sm font-medium">Syncing your AI Fitness Dashboard...</p>
      </div>
    );
  }

  const activePlan = data?.activePlan;
  const progressLogs = data?.progressLogs || [];
  const currentSchedule = activePlan?.schedule?.[selectedDayIndex] || activePlan?.schedule?.[0];

  // Prepare chart data
  const chartData = progressLogs.map(log => ({
    date: log.date.substring(5),
    postureScore: log.postureScore,
    weightKg: log.weightKg,
    calories: log.caloriesBurned
  }));

  return (
    <div className="space-y-6 pb-12">
      
      {/* Top Bento Header & Quick Action Row */}
      <div className="bg-zinc-900/50 border border-zinc-800 rounded-3xl p-6 relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-zinc-800 border border-zinc-700 overflow-hidden shrink-0">
            <img
              src={user?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'}
              alt={user?.name}
              className="w-full h-full object-cover"
            />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-white tracking-tight">
                {user?.name || 'Alex Rivera'}
              </h1>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                PRO • {user?.fitnessGoal || 'Hypertrophy & Posture'}
              </span>
            </div>
            <p className="text-zinc-500 text-xs mt-0.5">
              Neural biomechanical engine synced • Real-time posture tracking active
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsLogModalOpen(true)}
            className="px-4 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs transition-all flex items-center gap-2 shadow-lg shadow-indigo-600/20"
          >
            <PlusCircle className="w-4 h-4 stroke-[2.5]" />
            <span>Log Workout Session</span>
          </button>
          <button
            onClick={onNavigateToPosture}
            className="px-4 py-2.5 rounded-2xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-bold text-xs transition-all border border-zinc-700 flex items-center gap-2"
          >
            <Activity className="w-4 h-4 text-emerald-400" />
            <span>Posture Studio</span>
          </button>
        </div>
      </div>

      {/* Hero Bento Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Streak Bento Block */}
        <div className="bg-zinc-900/50 border border-zinc-800 rounded-3xl p-5 flex flex-col justify-between relative overflow-hidden group hover:border-zinc-700 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-zinc-500">Active Streak</span>
            <span className="w-2 h-2 rounded-full bg-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.5)]"></span>
          </div>
          <div className="my-3 flex items-baseline gap-2">
            <h4 className="text-3xl font-bold text-white">{data?.stats.streakDays || 14}</h4>
            <span className="text-amber-400 text-xs font-bold font-mono">DAYS ACTIVE</span>
          </div>
          <p className="text-[11px] text-zinc-400">Top 5% consistency in bracket</p>
        </div>

        {/* Posture Score Bento Block */}
        <div className="bg-zinc-900/50 border border-zinc-800 rounded-3xl p-5 flex flex-col justify-between relative overflow-hidden group hover:border-zinc-700 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-zinc-500">AI Health Score</span>
            <span className="text-indigo-400 text-xs font-mono font-bold">LEVEL 42</span>
          </div>
          <div className="my-3 flex items-baseline gap-2">
            <h4 className="text-3xl font-bold text-white">{data?.stats.avgPostureScore || 88}%</h4>
            <span className="text-emerald-400 text-xs font-bold">+4.2% vs last week</span>
          </div>
          <div className="h-2 w-full bg-zinc-800 rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 w-[88%]"></div>
          </div>
        </div>

        {/* Calories / Sessions Bento Block */}
        <div className="bg-zinc-900/50 border border-zinc-800 rounded-3xl p-5 flex flex-col justify-between relative overflow-hidden group hover:border-zinc-700 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-zinc-500">Workouts Logged</span>
            <span className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]"></span>
          </div>
          <div className="my-3 flex items-baseline gap-2">
            <h4 className="text-3xl font-bold text-white">{data?.stats.totalWorkouts || 12}</h4>
            <span className="text-zinc-400 text-xs font-medium">SESSIONS</span>
          </div>
          <p className="text-[11px] text-zinc-400">Target 4x/week frequency</p>
        </div>

        {/* Body Metrics Bento Block */}
        <div className="bg-zinc-900/50 border border-zinc-800 rounded-3xl p-5 flex flex-col justify-between relative overflow-hidden group hover:border-zinc-700 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-zinc-500">Current Weight</span>
            <span className="text-xs text-zinc-400 font-mono">BMI 22.8</span>
          </div>
          <div className="my-3 flex items-baseline gap-2">
            <h4 className="text-3xl font-bold text-white">{data?.stats.currentWeightKg || 72.5}</h4>
            <span className="text-zinc-400 text-xs font-bold">KG</span>
          </div>
          <p className="text-[11px] text-zinc-400">Height: {data?.stats.heightCm || 178} cm</p>
        </div>

      </div>

      {/* Main Bento Layout Row: Active Plan + Featured AI Coach & Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        
        {/* Left Bento: Active Workout Plan Schedule (7 Cols) */}
        <div className="lg:col-span-7 bg-zinc-900/50 border border-zinc-800 rounded-3xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-zinc-500 block mb-1">
                  Personalized AI Workout Plan
                </span>
                <h3 className="text-lg font-bold text-white">
                  {activePlan?.title || '4-Week Ergonomic Alignment & Muscle Gain'}
                </h3>
              </div>
              <button
                onClick={onNavigateToGenerator}
                className="px-3.5 py-1.5 rounded-full bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-xs text-zinc-300 font-semibold transition-all flex items-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                <span>New Plan</span>
              </button>
            </div>

            {/* Day Selector Tabs */}
            <div className="flex items-center gap-2 mb-4 overflow-x-auto pb-1">
              {activePlan?.schedule?.map((day, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedDayIndex(idx)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all ${
                    selectedDayIndex === idx
                      ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                      : 'bg-zinc-800/60 text-zinc-400 hover:text-white'
                  }`}
                >
                  {day.day}: {day.muscleGroup.split('(')[0]}
                </button>
              ))}
            </div>

            {/* Exercises List */}
            <div className="space-y-3">
              {currentSchedule?.exercises.map((ex, exIdx) => (
                <div
                  key={exIdx}
                  className="flex items-center justify-between p-3.5 bg-zinc-800/50 rounded-2xl border border-zinc-700/80 hover:border-zinc-600 transition-all"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-7 h-7 flex items-center justify-center bg-indigo-600 rounded-lg text-xs font-bold text-white shrink-0">
                      0{exIdx + 1}
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-white">{ex.name}</p>
                      <p className="text-[11px] text-zinc-400">{ex.formTip}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-xs font-mono font-bold text-emerald-400 bg-zinc-800 px-2.5 py-1 rounded-lg border border-zinc-700">
                      {ex.sets} × {ex.reps}
                    </span>
                    <span className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]"></span>
                  </div>
                </div>
              ))}
            </div>

            {/* Nutrition Guidelines */}
            {activePlan?.nutritionTips && activePlan.nutritionTips.length > 0 && (
              <div className="mt-4 p-4 rounded-2xl bg-indigo-950/20 border border-indigo-500/20 text-xs space-y-1">
                <div className="font-bold text-indigo-400 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>AI Posture & Recovery Nutrition</span>
                </div>
                <ul className="text-zinc-300 space-y-1 pl-4 list-disc text-[11px]">
                  {activePlan.nutritionTips.map((tip, tIdx) => (
                    <li key={tIdx}>{tip}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>

        {/* Right Bento: Featured Neural Coach Bot (5 Cols) */}
        <div className="lg:col-span-5 bg-indigo-600 rounded-3xl p-6 flex flex-col justify-between text-white shadow-xl">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 bg-white/20 rounded-2xl flex items-center justify-center font-bold">
                  <Sparkles className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="font-bold text-base leading-snug">Neural Coach Bot</h3>
                  <p className="text-[10px] text-white/70 font-mono uppercase">Gemini 3.6 Flash Active</p>
                </div>
              </div>
              <span className="px-2.5 py-1 bg-white/10 rounded-full text-[10px] font-bold font-mono">
                24/7 PRO
              </span>
            </div>

            <div className="bg-indigo-700/60 rounded-2xl p-4 text-xs space-y-2 border border-indigo-400/20 mb-4">
              <p className="text-white/80 italic font-mono text-[11px]">"Biomechanical status check for Alex..."</p>
              <p className="text-white font-medium leading-relaxed">
                Your forward head angle is currently down to 14° (Optimal &lt; 15°). Continue with 3 sets of Scapular Wall Slides before heavy upper body pressing today.
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <button
              onClick={() => onNavigateToPosture()}
              className="w-full py-3 rounded-2xl bg-white text-indigo-600 font-bold text-xs hover:bg-zinc-100 transition-all flex items-center justify-center gap-2 shadow-lg"
            >
              <span>Launch Live Posture Vision</span>
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>
        </div>

      </div>

      {/* Bottom Bento Row: Posture History Area Chart & Live Ticker */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        
        {/* Posture Trend Chart (8 Cols) */}
        <div className="lg:col-span-8 bg-zinc-900/50 border border-zinc-800 rounded-3xl p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-zinc-500 block">
                Posture Alignment Trend
              </span>
              <h3 className="text-sm font-bold text-white">Evaluated Sessions Breakdown</h3>
            </div>
            <span className="text-xs font-mono text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20">
              Avg Score: {data?.stats.avgPostureScore || 88}%
            </span>
          </div>

          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="bentoPostureGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.5}/>
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                <XAxis dataKey="date" stroke="#71717a" fontSize={10} />
                <YAxis domain={[70, 100]} stroke="#71717a" fontSize={10} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a', borderRadius: '16px', fontSize: '12px', color: '#fff' }}
                  labelStyle={{ color: '#a1a1aa' }}
                />
                <Area type="monotone" dataKey="postureScore" stroke="#6366f1" strokeWidth={2.5} fillOpacity={1} fill="url(#bentoPostureGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Live Community Stream (4 Cols) */}
        <div className="lg:col-span-4 bg-zinc-900/50 border border-zinc-800 rounded-3xl p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-500">Live Sync Stream</h3>
            </div>
            <span className="text-[10px] font-mono text-zinc-500">WebSocket</span>
          </div>

          <div className="space-y-2.5 max-h-48 overflow-y-auto pr-1">
            {liveEvents.length === 0 ? (
              <div className="p-4 text-center text-xs text-zinc-500 bg-zinc-950/50 rounded-2xl border border-zinc-800">
                Waiting for community activity stream...
              </div>
            ) : (
              liveEvents.map((ev, idx) => (
                <div key={idx} className="p-3 rounded-2xl bg-zinc-800/50 border border-zinc-700/80 text-xs flex items-center gap-3">
                  <div className="w-7 h-7 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-xs shrink-0">
                    {ev.userName.charAt(0)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between text-zinc-200">
                      <span className="font-semibold truncate text-[11px]">{ev.userName}</span>
                      <span className="text-[9px] font-mono text-zinc-500">{new Date(ev.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                    <p className="text-[10px] text-zinc-400 truncate mt-0.5">
                      Logged <strong className="text-indigo-400">{ev.workoutTitle}</strong> • Score {ev.postureScore}%
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>

      {/* Log Workout Modal */}
      {isLogModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <PlusCircle className="w-5 h-5 text-indigo-400" />
                <span>Log Completed Workout Session</span>
              </h3>
              <button 
                onClick={() => setIsLogModalOpen(false)}
                className="text-zinc-500 hover:text-white text-sm"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleLogProgress} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-zinc-300 block mb-1">Workout Title</label>
                <input
                  type="text"
                  value={workoutTitle}
                  onChange={e => setWorkoutTitle(e.target.value)}
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-2xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-zinc-300 block mb-1">Weight (kg)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={weightKg}
                    onChange={e => setWeightKg(Number(e.target.value))}
                    className="w-full bg-zinc-800 border border-zinc-700 rounded-2xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-zinc-300 block mb-1">Posture Score (%)</label>
                  <input
                    type="number"
                    min="50"
                    max="100"
                    value={postureScore}
                    onChange={e => setPostureScore(Number(e.target.value))}
                    className="w-full bg-zinc-800 border border-zinc-700 rounded-2xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-zinc-300 block mb-1">Calories Burned (kcal)</label>
                <input
                  type="number"
                  value={caloriesBurned}
                  onChange={e => setCaloriesBurned(Number(e.target.value))}
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-2xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-zinc-300 block mb-1">Notes / Biomechanical Feeling</label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={e => setNotes(e.target.value)}
                  placeholder="e.g. Scapular retraction felt smooth, lower back rested well."
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-2xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsLogModalOpen(false)}
                  className="px-4 py-2 rounded-2xl bg-zinc-800 hover:bg-zinc-700 text-xs font-semibold text-zinc-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs transition-all shadow-lg shadow-indigo-600/30"
                >
                  Save & Broadcast Log
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
