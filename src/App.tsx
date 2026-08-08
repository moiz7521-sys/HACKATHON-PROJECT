import React, { useState } from 'react';
import { AuthProvider } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import { Navbar } from './components/Navbar';
import { UserDashboard } from './components/UserDashboard';
import { WorkoutPlanGenerator } from './components/WorkoutPlanGenerator';
import { PostureStudio } from './components/PostureStudio';
import { AICoachChat } from './components/AICoachChat';
import { AdminPanel } from './components/AdminPanel';
import { Zap, ShieldCheck, Heart, Sparkles } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('dashboard');

  return (
    <AuthProvider>
      <SocketProvider>
        <div className="min-h-screen bg-[#09090b] text-zinc-100 flex flex-col font-sans selection:bg-indigo-500 selection:text-white">
          
          {/* Top Bar Navigation */}
          <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />

          {/* Main Content Area */}
          <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
            {activeTab === 'dashboard' && (
              <UserDashboard 
                onNavigateToGenerator={() => setActiveTab('workout-generator')} 
                onNavigateToPosture={() => setActiveTab('posture-studio')} 
              />
            )}

            {activeTab === 'workout-generator' && (
              <WorkoutPlanGenerator 
                onPlanCreated={() => setActiveTab('dashboard')} 
              />
            )}

            {activeTab === 'posture-studio' && (
              <PostureStudio />
            )}

            {activeTab === 'ai-bot' && (
              <AICoachChat />
            )}

            {activeTab === 'admin' && (
              <AdminPanel />
            )}
          </main>

          {/* Footer */}
          <footer className="border-t border-zinc-800/80 bg-[#09090b]/80 py-6 text-xs text-zinc-500">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex gap-6 text-[10px] text-zinc-500 font-bold uppercase tracking-widest">
                <span className="flex items-center gap-2">
                  <span className="w-5 h-5 bg-indigo-600 rounded flex items-center justify-center font-bold text-white text-[10px]">NF</span>
                  <span className="text-zinc-200">NEURAL-FIT AI STUDIO</span>
                </span>
                <span className="hidden md:inline">Post-Workout Analysis</span>
                <span className="hidden md:inline">Community Labs</span>
              </div>

              <div className="flex items-center gap-2 text-xs">
                <span className="text-zinc-500">Integration Status:</span>
                <span className="flex items-center gap-1.5 px-2.5 py-1 bg-emerald-500/10 text-emerald-400 rounded-full border border-emerald-500/20 text-[11px] font-mono">
                  <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></div>
                  Neural Sync Active
                </span>
              </div>
            </div>
          </footer>

        </div>
      </SocketProvider>
    </AuthProvider>
  );
}
