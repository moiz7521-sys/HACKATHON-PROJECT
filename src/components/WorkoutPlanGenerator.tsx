import React, { useState } from 'react';
import { 
  Sparkles, 
  Dumbbell, 
  Target, 
  Clock, 
  CheckCircle2, 
  ShieldAlert, 
  ChevronRight, 
  Flame, 
  BookOpen, 
  Zap,
  ArrowRight
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { WorkoutPlan } from '../types';

export const WorkoutPlanGenerator: React.FC<{ onPlanCreated: () => void }> = ({ onPlanCreated }) => {
  const { token } = useAuth();
  const [step, setStep] = useState<number>(1);
  const [loading, setLoading] = useState<boolean>(false);

  // Form State
  const [goal, setGoal] = useState<string>('Posture Alignment & Muscle Tone');
  const [fitnessLevel, setFitnessLevel] = useState<string>('Intermediate');
  const [daysPerWeek, setDaysPerWeek] = useState<number>(4);
  const [durationWeeks, setDurationWeeks] = useState<number>(4);
  const [equipment, setEquipment] = useState<string>('Dumbbells & Resistance Bands');
  const [postureFocus, setPostureFocus] = useState<string>('Forward Head & Rounded Shoulders (Tech Neck)');
  const [medicalNotes, setMedicalNotes] = useState<string>('');

  const [generatedPlan, setGeneratedPlan] = useState<WorkoutPlan | null>(null);
  const [activeDayIdx, setActiveDayIdx] = useState<number>(0);

  const handleGenerate = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/ai/workout-plan', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          goal,
          fitnessLevel,
          daysPerWeek,
          durationWeeks,
          equipment,
          postureFocus,
          medicalNotes
        })
      });

      if (res.ok) {
        const data = await res.json();
        setGeneratedPlan(data.plan);
      }
    } catch (err) {
      console.error('Failed to generate workout plan:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-12">
      
      {/* Header */}
      <div className="text-center space-y-2 max-w-2xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-mono font-bold uppercase">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Gemini 3.6 Flash Engine</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
          AI Personalized Workout Generator
        </h1>
        <p className="text-zinc-400 text-xs sm:text-sm">
          Build a custom strength and posture correction program tailored to your goals, available equipment, and body alignment priorities.
        </p>
      </div>

      {!generatedPlan ? (
        <div className="bg-zinc-900/50 rounded-3xl border border-zinc-800 p-6 sm:p-8 space-y-8">
          
          {/* Progress Step Indicator */}
          <div className="flex items-center justify-between border-b border-zinc-800 pb-6 text-xs font-semibold">
            {[
              { num: 1, title: 'Goal & Level' },
              { num: 2, title: 'Schedule & Split' },
              { num: 3, title: 'Equipment & Posture' },
              { num: 4, title: 'AI Generation' }
            ].map(s => (
              <div key={s.num} className="flex items-center gap-2">
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-mono font-bold transition-all ${
                    step === s.num
                      ? 'bg-indigo-600 text-white ring-4 ring-indigo-500/20'
                      : step > s.num
                      ? 'bg-zinc-800 text-indigo-400 border border-indigo-500/30'
                      : 'bg-zinc-800/80 text-zinc-500'
                  }`}
                >
                  {step > s.num ? '✓' : s.num}
                </div>
                <span className={step === s.num ? 'text-white' : 'text-zinc-500 hidden sm:inline'}>
                  {s.title}
                </span>
              </div>
            ))}
          </div>

          {/* STEP 1: Goal & Experience Level */}
          {step === 1 && (
            <div className="space-y-6">
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-zinc-400 block mb-3">Primary Training Objective</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {[
                    { title: 'Posture Alignment & Muscle Tone', desc: 'Correct forward head posture, rounded shoulders & strengthen back' },
                    { title: 'Hypertrophy & Lean Muscle Gain', desc: 'Progressive overload focus for upper body and lower body mass' },
                    { title: 'Fat Loss & Athletic Conditioning', desc: 'High energy expenditure with joint-safe movement patterns' },
                    { title: 'Core Stability & Lumbar Support', desc: 'Decompress spine, strengthen abdominal wall and glute bridges' }
                  ].map((item, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setGoal(item.title)}
                      className={`p-4 rounded-2xl text-left border transition-all ${
                        goal === item.title
                          ? 'bg-indigo-600/10 border-indigo-500 text-white ring-1 ring-indigo-500'
                          : 'bg-zinc-800/50 border-zinc-700/80 text-zinc-300 hover:border-zinc-600'
                      }`}
                    >
                      <div className="font-semibold text-sm">{item.title}</div>
                      <div className="text-xs text-zinc-400 mt-1">{item.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-zinc-400 block mb-3">Fitness Experience Level</label>
                <div className="grid grid-cols-3 gap-3">
                  {['Beginner', 'Intermediate', 'Advanced'].map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setFitnessLevel(lvl)}
                      className={`py-3 px-4 rounded-2xl text-center text-xs font-bold border transition-all ${
                        fitnessLevel === lvl
                          ? 'bg-indigo-600 text-white border-indigo-500'
                          : 'bg-zinc-800/50 border-zinc-700/80 text-zinc-400 hover:border-zinc-600'
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex justify-end pt-4">
                <button
                  onClick={() => setStep(2)}
                  className="px-6 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center gap-2 shadow-lg shadow-indigo-600/20"
                >
                  <span>Next: Schedule</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: Schedule & Duration */}
          {step === 2 && (
            <div className="space-y-6">
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-zinc-400 block mb-3">Days Per Week ({daysPerWeek} Days)</label>
                <div className="flex items-center gap-3">
                  {[2, 3, 4, 5, 6].map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setDaysPerWeek(num)}
                      className={`flex-1 py-3 rounded-2xl text-center text-xs font-extrabold border transition-all ${
                        daysPerWeek === num
                          ? 'bg-indigo-600 border-indigo-500 text-white shadow-md shadow-indigo-600/20'
                          : 'bg-zinc-800/50 border-zinc-700/80 text-zinc-400 hover:border-zinc-600'
                      }`}
                    >
                      {num} Days
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-zinc-400 block mb-3">Program Duration</label>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { weeks: 4, label: '4 Weeks (Quick Reset)' },
                    { weeks: 8, label: '8 Weeks (Transformative)' },
                    { weeks: 12, label: '12 Weeks (Mastery)' }
                  ].map((dur) => (
                    <button
                      key={dur.weeks}
                      type="button"
                      onClick={() => setDurationWeeks(dur.weeks)}
                      className={`p-4 rounded-2xl text-center border text-xs font-bold transition-all ${
                        durationWeeks === dur.weeks
                          ? 'bg-indigo-600/10 border-indigo-500 text-indigo-400'
                          : 'bg-zinc-800/50 border-zinc-700/80 text-zinc-400 hover:border-zinc-600'
                      }`}
                    >
                      {dur.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex justify-between pt-4">
                <button
                  onClick={() => setStep(1)}
                  className="px-5 py-2.5 rounded-2xl bg-zinc-800 text-zinc-300 text-xs font-semibold hover:bg-zinc-700"
                >
                  Back
                </button>
                <button
                  onClick={() => setStep(3)}
                  className="px-6 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center gap-2 shadow-lg shadow-indigo-600/20"
                >
                  <span>Next: Equipment</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: Equipment & Posture Focus */}
          {step === 3 && (
            <div className="space-y-6">
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-zinc-400 block mb-3">Available Equipment</label>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    'Full Commercial Gym (Barbells, Cables, Machines)',
                    'Dumbbells & Resistance Bands',
                    'Kettlebells & Bodyweight Bar',
                    'Strict Bodyweight / At-Home Minimal'
                  ].map((eq) => (
                    <button
                      key={eq}
                      type="button"
                      onClick={() => setEquipment(eq)}
                      className={`p-3.5 rounded-2xl text-left border text-xs font-semibold transition-all ${
                        equipment === eq
                          ? 'bg-indigo-600/10 border-indigo-500 text-white'
                          : 'bg-zinc-800/50 border-zinc-700/80 text-zinc-400 hover:border-zinc-600'
                      }`}
                    >
                      {eq}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-zinc-400 block mb-3">Posture & Ergonomic Priority Target</label>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    'Forward Head & Rounded Shoulders (Tech Neck)',
                    'Anterior Pelvic Tilt & Tight Hip Flexors',
                    'Thoracic Kyphosis (Upper Back Rounding)',
                    'General Desk-Worker Spinal Decompression'
                  ].map((pf) => (
                    <button
                      key={pf}
                      type="button"
                      onClick={() => setPostureFocus(pf)}
                      className={`p-3.5 rounded-2xl text-left border text-xs font-semibold transition-all ${
                        postureFocus === pf
                          ? 'bg-indigo-600/10 border-indigo-500 text-indigo-300'
                          : 'bg-zinc-800/50 border-zinc-700/80 text-zinc-400 hover:border-zinc-600'
                      }`}
                    >
                      {pf}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-zinc-300 block mb-1">
                  Optional Injury / Physical Constraints
                </label>
                <input
                  type="text"
                  placeholder="e.g. Minor right shoulder impingement, avoid heavy overhead barbell presses."
                  value={medicalNotes}
                  onChange={e => setMedicalNotes(e.target.value)}
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-2xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex justify-between pt-4">
                <button
                  onClick={() => setStep(2)}
                  className="px-5 py-2.5 rounded-2xl bg-zinc-800 text-zinc-300 text-xs font-semibold hover:bg-zinc-700"
                >
                  Back
                </button>
                <button
                  onClick={() => {
                    setStep(4);
                    handleGenerate();
                  }}
                  className="px-6 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center gap-2 shadow-lg shadow-indigo-600/25"
                >
                  <Sparkles className="w-4 h-4 fill-white" />
                  <span>Generate AI Workout Plan</span>
                </button>
              </div>
            </div>
          )}

          {/* STEP 4: Loading State */}
          {step === 4 && loading && (
            <div className="py-16 text-center space-y-4">
              <div className="w-12 h-12 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin mx-auto" />
              <div>
                <h3 className="text-base font-bold text-white">Synthesizing Biomechanical Program...</h3>
                <p className="text-xs text-zinc-400 mt-1 max-w-sm mx-auto">
                  Gemini 3.6 Flash is tailoring exercise selections, set/rep ratios, and posture form cues for {postureFocus}.
                </p>
              </div>
            </div>
          )}

        </div>
      ) : (
        /* Display Generated Plan */
        <div className="bg-zinc-900/50 rounded-3xl border border-zinc-800 p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-800 pb-5">
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold font-mono uppercase bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                  Generated AI Plan
                </span>
                <span className="text-xs text-zinc-400">{generatedPlan.durationWeeks} Weeks • {generatedPlan.fitnessLevel}</span>
              </div>
              <h2 className="text-xl font-bold text-white mt-1">{generatedPlan.title}</h2>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => {
                  setGeneratedPlan(null);
                  setStep(1);
                }}
                className="px-4 py-2 rounded-2xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-semibold border border-zinc-700"
              >
                Regenerate
              </button>
              <button
                onClick={() => {
                  onPlanCreated();
                }}
                className="px-5 py-2 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-lg shadow-indigo-600/20 flex items-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Save to Dashboard</span>
              </button>
            </div>
          </div>

          {/* Schedule Days */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2">
            {generatedPlan.schedule.map((day, dIdx) => (
              <button
                key={dIdx}
                onClick={() => setActiveDayIdx(dIdx)}
                className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-all ${
                  activeDayIdx === dIdx
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                    : 'bg-zinc-800 text-zinc-400 hover:text-white'
                }`}
              >
                {day.day}: {day.muscleGroup.split('(')[0]}
              </button>
            ))}
          </div>

          {/* Exercises for active day */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-2">
              <Dumbbell className="w-4 h-4 text-indigo-400" />
              <span>{generatedPlan.schedule[activeDayIdx]?.muscleGroup}</span>
            </h3>

            <div className="space-y-3">
              {generatedPlan.schedule[activeDayIdx]?.exercises.map((ex, exIdx) => (
                <div key={exIdx} className="p-4 rounded-2xl bg-zinc-800/50 border border-zinc-700/80 space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="font-semibold text-sm text-white flex items-center gap-2">
                      <span className="w-6 h-6 rounded-lg bg-indigo-600 text-white text-xs font-mono font-bold flex items-center justify-center">
                        {exIdx + 1}
                      </span>
                      {ex.name}
                    </div>
                    <div className="text-xs font-mono text-emerald-400 font-bold bg-zinc-800 px-3 py-1 rounded-xl border border-zinc-700">
                      {ex.sets} sets × {ex.reps} ({ex.restSec}s rest)
                    </div>
                  </div>
                  <p className="text-xs text-zinc-400 pl-8">
                    💡 <strong className="text-zinc-300">Biomechanical Cue:</strong> {ex.formTip}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Nutrition Tips */}
          {generatedPlan.nutritionTips && generatedPlan.nutritionTips.length > 0 && (
            <div className="p-4 rounded-2xl bg-indigo-950/20 border border-indigo-500/20 space-y-2">
              <div className="text-xs font-bold text-indigo-400 flex items-center gap-2">
                <Sparkles className="w-4 h-4" />
                <span>AI Nutrition & Posture Recovery Notes</span>
              </div>
              <ul className="text-xs text-zinc-300 pl-5 list-disc space-y-1">
                {generatedPlan.nutritionTips.map((tip, idx) => (
                  <li key={idx}>{tip}</li>
                ))}
              </ul>
            </div>
          )}

        </div>
      )}

    </div>
  );
};
