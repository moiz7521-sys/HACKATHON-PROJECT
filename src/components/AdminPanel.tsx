import React, { useEffect, useState } from 'react';
import {
  ShieldAlert,
  Users,
  FileCode,
  Sliders,
  MessageSquare,
  History,
  Sparkles,
  Check,
  Edit3,
  Activity,
  Award,
  Search,
  Zap,
  Save,
  CheckCircle2,
  Lock
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { User, ChatLog, AdminLog, PromptConfig, AdminStats } from '../types';

export const AdminPanel: React.FC = () => {
  const { user, token, switchPersona } = useAuth();
  const [activeAdminTab, setActiveAdminTab] = useState<'stats' | 'users' | 'prompts' | 'chatlogs' | 'adminlogs'>('stats');

  // Data states
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [usersList, setUsersList] = useState<User[]>([]);
  const [chatLogs, setChatLogs] = useState<ChatLog[]>([]);
  const [adminLogs, setAdminLogs] = useState<AdminLog[]>([]);
  const [prompts, setPrompts] = useState<PromptConfig[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // Selected prompt for editing
  const [editingPromptKey, setEditingPromptKey] = useState<string>('bot_coach');
  const [systemPromptText, setSystemPromptText] = useState<string>('');
  const [temperatureVal, setTemperatureVal] = useState<number>(0.5);
  const [maxTokensVal, setMaxTokensVal] = useState<number>(512);
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false);

  // Search filter
  const [searchQuery, setSearchQuery] = useState('');

  const fetchAdminData = async () => {
    if (user?.role !== 'admin') return;
    setLoading(true);
    try {
      const headers = { Authorization: `Bearer ${token}` };

      const [sRes, uRes, cRes, aRes, pRes] = await Promise.all([
        fetch('/api/admin/stats', { headers }),
        fetch('/api/admin/users', { headers }),
        fetch('/api/admin/chat-logs', { headers }),
        fetch('/api/admin/admin-logs', { headers }),
        fetch('/api/admin/prompts', { headers }),
      ]);

      if (sRes.ok) setStats((await sRes.json()).stats);
      if (uRes.ok) setUsersList((await uRes.json()).users);
      if (cRes.ok) setChatLogs((await cRes.json()).chatLogs);
      if (aRes.ok) setAdminLogs((await aRes.json()).adminLogs);
      if (pRes.ok) {
        const pList = (await pRes.json()).prompts;
        setPrompts(pList);
        const botP = pList.find((p: PromptConfig) => p.key === 'bot_coach') || pList[0];
        if (botP) {
          setEditingPromptKey(botP.key);
          setSystemPromptText(botP.systemPrompt);
          setTemperatureVal(botP.temperature);
          setMaxTokensVal(botP.maxTokens);
        }
      }
    } catch (err) {
      console.error('Error fetching admin panel data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, [user, token]);

  const handleRoleChange = async (userId: string, currentRole: string) => {
    const newRole = currentRole === 'admin' ? 'user' : 'admin';
    try {
      const res = await fetch(`/api/admin/users/${userId}/role`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ role: newRole })
      });

      if (res.ok) {
        fetchAdminData();
      }
    } catch (err) {
      console.error('Role update error:', err);
    }
  };

  const handlePromptSelect = (key: string) => {
    setEditingPromptKey(key);
    const p = prompts.find(item => item.key === key);
    if (p) {
      setSystemPromptText(p.systemPrompt);
      setTemperatureVal(p.temperature);
      setMaxTokensVal(p.maxTokens);
    }
  };

  const handleSavePrompt = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch(`/api/admin/prompts/${editingPromptKey}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          systemPrompt: systemPromptText,
          temperature: temperatureVal,
          maxTokens: maxTokensVal
        })
      });

      if (res.ok) {
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 2500);
        fetchAdminData();
      }
    } catch (err) {
      console.error('Failed to save prompt config:', err);
    }
  };

  if (user?.role !== 'admin') {
    return (
      <div className="max-w-xl mx-auto py-16 text-center space-y-5 bg-zinc-900/50 border border-zinc-800 rounded-3xl p-8">
        <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 flex items-center justify-center mx-auto">
          <Lock className="w-8 h-8" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-white">Admin Authorization Required</h2>
          <p className="text-xs text-zinc-400 mt-1">
            You are currently viewing as <strong className="text-emerald-400">{user?.name} (User)</strong>. Switch to Admin persona to access prompt management and system logs.
          </p>
        </div>
        <button
          onClick={() => switchPersona('admin')}
          className="px-6 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-lg shadow-indigo-600/30 transition-all inline-flex items-center gap-2"
        >
          <ShieldAlert className="w-4 h-4" />
          <span>Switch to Admin Persona (Sarah Connor)</span>
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-12 max-w-7xl mx-auto">

      {/* Admin Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-zinc-900/50 p-6 rounded-3xl border border-zinc-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-indigo-600 text-white flex items-center justify-center font-bold shadow-lg shadow-indigo-600/20">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-white">AI Studio Admin Panel</h1>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold font-mono uppercase bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                Master Role
              </span>
            </div>
            <p className="text-xs text-zinc-400 mt-0.5">Prompt Management System, User RBAC & AI Log Audit</p>
          </div>
        </div>

        {/* Tab Navigation - Pill Selector */}
        <div className="flex items-center p-1 bg-zinc-900 border border-zinc-800 rounded-full text-xs overflow-x-auto">
          {[
            { id: 'stats', label: 'Overview', icon: Activity },
            { id: 'prompts', label: 'Prompt System', icon: Sliders },
            { id: 'users', label: 'Users', icon: Users },
            { id: 'chatlogs', label: 'Chat Logs', icon: MessageSquare },
            { id: 'adminlogs', label: 'Audit Trail', icon: History }
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveAdminTab(tab.id as any)}
                className={`px-3.5 py-2 rounded-full font-bold transition-all flex items-center gap-1.5 whitespace-nowrap ${activeAdminTab === tab.id
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                    : 'text-zinc-400 hover:text-white'
                  }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB 1: SYSTEM OVERVIEW STATS */}
      {activeAdminTab === 'stats' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-zinc-900/50 p-5 rounded-3xl border border-zinc-800 space-y-2">
              <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider font-mono">Total Registered Users</span>
              <div className="text-3xl font-extrabold text-white">{stats?.totalUsers || 2}</div>
              <p className="text-[11px] text-emerald-400">100% active this week</p>
            </div>

            <div className="bg-zinc-900/50 p-5 rounded-3xl border border-zinc-800 space-y-2">
              <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider font-mono">Generated Workout Plans</span>
              <div className="text-3xl font-extrabold text-white">{stats?.activePlans || 3}</div>
              <p className="text-[11px] text-indigo-400">Gemini 3.6 Flash JSON schemas</p>
            </div>

            <div className="bg-zinc-900/50 p-5 rounded-3xl border border-zinc-800 space-y-2">
              <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider font-mono">AI Chat Queries Handled</span>
              <div className="text-3xl font-extrabold text-white">{stats?.totalChatQueries || 14}</div>
              <p className="text-[11px] text-indigo-400">Avg latency 380ms</p>
            </div>

            <div className="bg-zinc-900/50 p-5 rounded-3xl border border-zinc-800 space-y-2">
              <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider font-mono">System Posture Avg</span>
              <div className="text-3xl font-extrabold text-white">{stats?.avgPostureScore || 88}%</div>
              <p className="text-[11px] text-emerald-400">High alignment score</p>
            </div>
          </div>

          <div className="bg-zinc-900/50 rounded-3xl border border-zinc-800 p-6 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-2">
              <Zap className="w-4 h-4 text-indigo-400" />
              <span>Prompt Management System Quick Status</span>
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {prompts.map(p => (
                <div key={p.key} className="p-4 rounded-2xl bg-zinc-800/50 border border-zinc-700/80 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs text-white">{p.name}</span>
                    <span className="text-[10px] font-mono text-emerald-400 bg-zinc-800 px-2 py-0.5 rounded-full border border-zinc-700">
                      T: {p.temperature}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-400 line-clamp-2">{p.description}</p>
                  <button
                    onClick={() => {
                      handlePromptSelect(p.key);
                      setActiveAdminTab('prompts');
                    }}
                    className="text-[11px] text-indigo-400 font-semibold hover:underline flex items-center gap-1 pt-1"
                  >
                    <span>Edit Instructions</span>
                    <Edit3 className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: PROMPT MANAGEMENT SYSTEM (AI LAYER) */}
      {activeAdminTab === 'prompts' && (
        <div className="bg-zinc-900/50 rounded-3xl border border-zinc-800 p-6 space-y-6">
          <div className="border-b border-zinc-800 pb-4">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Sliders className="w-5 h-5 text-indigo-400" />
              <span>Gemini AI Prompt Management System</span>
            </h2>
            <p className="text-xs text-zinc-400 mt-1">
              Customize system instruction templates and hyper-parameters for Workout Generator, Posture Vision Evaluator, and To-The-Point Coach Bot.
            </p>
          </div>

          {/* Prompt Key Selector */}
          <div className="flex items-center gap-3">
            {prompts.map(p => (
              <button
                key={p.key}
                onClick={() => handlePromptSelect(p.key)}
                className={`px-4 py-2 rounded-2xl text-xs font-bold transition-all border ${editingPromptKey === p.key
                    ? 'bg-indigo-600 border-indigo-500 text-white shadow-md shadow-indigo-600/30'
                    : 'bg-zinc-800/50 border-zinc-700/80 text-zinc-400 hover:text-white'
                  }`}
              >
                {p.name}
              </button>
            ))}
          </div>

          {/* Editor Form */}
          <form onSubmit={handleSavePrompt} className="space-y-5">
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-zinc-400 block mb-2">
                System Prompt Instructions
              </label>
              <textarea
                rows={6}
                value={systemPromptText}
                onChange={e => setSystemPromptText(e.target.value)}
                className="w-full bg-zinc-800 border border-zinc-700 rounded-2xl p-4 text-xs sm:text-sm text-white font-mono leading-relaxed focus:outline-none focus:border-indigo-500"
                required
              />
              <p className="text-[11px] text-zinc-500 mt-1">
                Directly dictates Gemini persona behavior, formatting schema, and tone.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-zinc-300 block mb-1">
                  Temperature ({temperatureVal})
                </label>
                <input
                  type="range"
                  min="0.0"
                  max="1.0"
                  step="0.05"
                  value={temperatureVal}
                  onChange={e => setTemperatureVal(parseFloat(e.target.value))}
                  className="w-full accent-indigo-500"
                />
                <div className="flex justify-between text-[10px] text-zinc-500 font-mono mt-1">
                  <span>0.0 (Deterministic)</span>
                  <span>1.0 (Creative)</span>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-zinc-300 block mb-1">
                  Max Output Tokens
                </label>
                <input
                  type="number"
                  value={maxTokensVal}
                  onChange={e => setMaxTokensVal(parseInt(e.target.value))}
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-2xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            <div className="flex items-center justify-between pt-2">
              {saveSuccess && (
                <div className="text-xs font-bold text-emerald-400 flex items-center gap-1.5 bg-emerald-950/40 border border-emerald-500/30 px-3 py-1.5 rounded-full">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Prompt settings saved & active live!</span>
                </div>
              )}
              <div className="ml-auto flex gap-3">
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-lg shadow-indigo-600/30 flex items-center gap-2"
                >
                  <Save className="w-4 h-4" />
                  <span>Save System Prompt</span>
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* TAB 3: USER MANAGEMENT */}
      {activeAdminTab === 'users' && (
        <div className="bg-zinc-900/50 rounded-3xl border border-zinc-800 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Users className="w-5 h-5 text-indigo-400" />
              <span>User Role & Authorization Management</span>
            </h2>
            <span className="text-xs font-mono text-zinc-400">{usersList.length} Accounts</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-zinc-800/80 text-zinc-400 uppercase font-mono text-[10px] border-b border-zinc-700">
                <tr>
                  <th className="p-3">User</th>
                  <th className="p-3">Email</th>
                  <th className="p-3">Role</th>
                  <th className="p-3">Streak</th>
                  <th className="p-3">Weight</th>
                  <th className="p-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800 text-zinc-200">
                {usersList.map((u) => (
                  <tr key={u.id} className="hover:bg-zinc-800/40">
                    <td className="p-3 flex items-center gap-2 font-semibold text-white">
                      <img src={u.avatar} alt={u.name} className="w-7 h-7 rounded-full object-cover" />
                      <span>{u.name}</span>
                    </td>
                    <td className="p-3 text-zinc-400">{u.email}</td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded-full font-mono text-[10px] font-bold uppercase ${u.role === 'admin'
                          ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-400/30'
                          : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                        }`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="p-3 font-mono text-amber-400 font-bold">{u.streak}d</td>
                    <td className="p-3">{u.weightKg} kg</td>
                    <td className="p-3 text-right">
                      <button
                        onClick={() => handleRoleChange(u.id, u.role)}
                        className="px-3 py-1 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs text-zinc-300 border border-zinc-700"
                      >
                        Set to {u.role === 'admin' ? 'User' : 'Admin'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: CHAT LOGS */}
      {activeAdminTab === 'chatlogs' && (
        <div className="bg-zinc-900/50 rounded-3xl border border-zinc-800 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-indigo-400" />
              <span>AI Coach Bot Chat Logs</span>
            </h2>
            <span className="text-xs font-mono text-zinc-400">{chatLogs.length} Queries Logged</span>
          </div>

          <div className="space-y-3">
            {chatLogs.map((log) => (
              <div key={log.id} className="p-4 rounded-2xl bg-zinc-800/50 border border-zinc-700/80 space-y-2 text-xs">
                <div className="flex items-center justify-between text-zinc-400">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-white">{log.userName}</span>
                    <span className="px-1.5 py-0.5 rounded-full bg-zinc-800 font-mono text-[10px] text-indigo-400">{log.model}</span>
                  </div>
                  <span className="font-mono text-[10px]">{new Date(log.timestamp).toLocaleString()} ({log.latencyMs}ms)</span>
                </div>
                <div className="text-zinc-300 font-semibold">Q: "{log.question}"</div>
                <div className="text-zinc-400 bg-zinc-900/60 p-2.5 rounded-xl border border-zinc-800">
                  A: {log.answer}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: AUDIT LOGS */}
      {activeAdminTab === 'adminlogs' && (
        <div className="bg-zinc-900/50 rounded-3xl border border-zinc-800 p-6 space-y-4">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <History className="w-5 h-5 text-indigo-400" />
            <span>Admin Operational Audit Trail</span>
          </h2>

          <div className="space-y-2 text-xs">
            {adminLogs.map((alog) => (
              <div key={alog.id} className="p-3 rounded-2xl bg-zinc-800/50 border border-zinc-700/80 flex items-center justify-between">
                <div>
                  <span className="font-mono text-indigo-400 font-bold mr-2">[{alog.action}]</span>
                  <span className="text-zinc-200">{alog.details}</span>
                  <span className="text-zinc-500 text-[10px] font-mono block mt-0.5">By {alog.adminName}</span>
                </div>
                <span className="font-mono text-[10px] text-zinc-400">{new Date(alog.timestamp).toLocaleTimeString()}</span>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
};
