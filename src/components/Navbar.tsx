import React from 'react';
import {
  Dumbbell,
  Camera,
  Bot,
  LayoutDashboard,
  ShieldAlert,
  Zap,
  UserCheck,
  LogOut,
  Sparkles,
  Wifi
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ activeTab, setActiveTab }) => {
  const { user, switchPersona, logout } = useAuth();
  const { isConnected } = useSocket();

  return (
    <header className="sticky top-0 z-50 bg-[#09090b]/90 backdrop-blur-md border-b border-zinc-800/80 text-zinc-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">

          {/* Logo & Brand */}
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => setActiveTab('dashboard')}>
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center font-bold text-lg text-white shadow-lg shadow-indigo-600/30">
              <img src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSLOl5FIgowKMS93K7wloG5qQqH_VqHaGiqav3WPjtPNw&s" alt="" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold tracking-tight text-white uppercase">
                  NEURAL-FIT AI
                </h1>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-bold uppercase tracking-wider">
                  Sync v2.6
                </span>
              </div>
              <p className="text-xs text-zinc-500 hidden sm:block">Pro Active AI Biomechanical Coaching</p>
            </div>
          </div>

          {/* Navigation Links - Pill Style */}
          <nav className="hidden md:flex items-center bg-zinc-900 border border-zinc-800 rounded-full px-1.5 py-1">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`px-4 py-1.5 text-sm rounded-full font-medium transition-all ${activeTab === 'dashboard'
                  ? 'bg-zinc-800 text-white font-semibold shadow-sm'
                  : 'text-zinc-400 hover:text-white'
                }`}
            >
              Dashboard
            </button>

            <button
              onClick={() => setActiveTab('workout-generator')}
              className={`px-4 py-1.5 text-sm rounded-full font-medium transition-all ${activeTab === 'workout-generator'
                  ? 'bg-zinc-800 text-white font-semibold shadow-sm'
                  : 'text-zinc-400 hover:text-white'
                }`}
            >
              Workouts
            </button>

            <button
              onClick={() => setActiveTab('posture-studio')}
              className={`px-4 py-1.5 text-sm rounded-full font-medium transition-all flex items-center gap-1.5 ${activeTab === 'posture-studio'
                  ? 'bg-zinc-800 text-white font-semibold shadow-sm'
                  : 'text-zinc-400 hover:text-white'
                }`}
            >
              <span>Posture</span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
            </button>

            <button
              onClick={() => setActiveTab('ai-bot')}
              className={`px-4 py-1.5 text-sm rounded-full font-medium transition-all ${activeTab === 'ai-bot'
                  ? 'bg-zinc-800 text-white font-semibold shadow-sm'
                  : 'text-zinc-400 hover:text-white'
                }`}
            >
              AI Coach
            </button>

            <button
              onClick={() => setActiveTab('admin')}
              className={`px-4 py-1.5 text-sm rounded-full font-medium transition-all flex items-center gap-1.5 ${activeTab === 'admin'
                  ? 'bg-indigo-600 text-white font-semibold shadow-sm shadow-indigo-600/30'
                  : 'text-indigo-400 hover:text-white'
                }`}
            >
              <span>Admin</span>
              {user?.role === 'admin' && (
                <span className="bg-indigo-500/20 text-indigo-300 text-[9px] px-1.5 py-0.2 rounded-full border border-indigo-400/30 font-bold uppercase">
                  PRO
                </span>
              )}
            </button>
          </nav>

          {/* Right Action & Persona Switcher */}
          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-semibold text-white">{user?.name || 'Alex Rivera'}</p>
              <p className="text-[10px] text-emerald-400 font-mono uppercase font-bold flex items-center justify-end gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                ONLINE • COACH ACTIVE
              </p>
            </div>

            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-full bg-zinc-800 border border-zinc-700 overflow-hidden relative shrink-0">
                <img
                  src={user?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'}
                  alt={user?.name}
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Quick Toggle Persona button */}
              <button
                onClick={() => switchPersona(user?.role === 'admin' ? 'user' : 'admin')}
                title={`Switch role to ${user?.role === 'admin' ? 'User (Alex)' : 'Admin (Sarah)'}`}
                className="p-2 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white hover:border-zinc-700 text-xs transition-colors"
              >
                <UserCheck className="w-4 h-4 text-indigo-400" />
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Tab bar */}
        <div className="md:hidden flex items-center justify-around py-2 border-t border-zinc-800 text-xs">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`p-2 rounded-lg flex flex-col items-center gap-1 ${activeTab === 'dashboard' ? 'text-indigo-400 font-semibold' : 'text-zinc-400'}`}
          >
            <LayoutDashboard className="w-5 h-5" />
            <span>Dash</span>
          </button>
          <button
            onClick={() => setActiveTab('workout-generator')}
            className={`p-2 rounded-lg flex flex-col items-center gap-1 ${activeTab === 'workout-generator' ? 'text-indigo-400 font-semibold' : 'text-zinc-400'}`}
          >
            <Dumbbell className="w-5 h-5" />
            <span>Workouts</span>
          </button>
          <button
            onClick={() => setActiveTab('posture-studio')}
            className={`p-2 rounded-lg flex flex-col items-center gap-1 ${activeTab === 'posture-studio' ? 'text-indigo-400 font-semibold' : 'text-zinc-400'}`}
          >
            <Camera className="w-5 h-5" />
            <span>Posture</span>
          </button>
          <button
            onClick={() => setActiveTab('ai-bot')}
            className={`p-2 rounded-lg flex flex-col items-center gap-1 ${activeTab === 'ai-bot' ? 'text-indigo-400 font-semibold' : 'text-zinc-400'}`}
          >
            <Bot className="w-5 h-5" />
            <span>Coach AI</span>
          </button>
          <button
            onClick={() => setActiveTab('admin')}
            className={`p-2 rounded-lg flex flex-col items-center gap-1 ${activeTab === 'admin' ? 'text-indigo-400 font-semibold' : 'text-zinc-400'}`}
          >
            <ShieldAlert className="w-5 h-5" />
            <span>Admin</span>
          </button>
        </div>
      </div>
    </header>
  );
};
