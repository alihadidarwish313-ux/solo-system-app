import React from 'react';
import { AppData } from '../types';
import { translations } from '../i18n';
import { Shield, Award, Zap, Flame, Calendar } from 'lucide-react';

interface HunterCardProps {
  data: AppData;
}

export const HunterCard: React.FC<HunterCardProps> = ({ data }) => {
  const t = translations[data.settings.language];
  const { profile, history } = data;
  const xpPercentage = Math.min(100, Math.round((profile.xp / profile.maxXp) * 100));

  // Generate last 7 days dummy or recorded history
  const last7Days = Array.from({ length: 7 }).map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const dateStr = d.toISOString().split('T')[0];
    const found = history.find(h => h.date === dateStr);
    return {
      date: dateStr,
      dayName: d.toLocaleDateString(data.settings.language === 'ar' ? 'ar-SA' : 'en-US', { weekday: 'short' }),
      completed: found ? found.completedCount : 0,
      total: found ? found.totalCount : (data.quests.length || 1)
    };
  });

  return (
    <div className="space-y-6 pb-24 max-w-2xl mx-auto px-4 pt-4">
      {/* Hunter ID Card */}
      <div className="relative bg-gradient-to-br from-slate-900/90 via-slate-900/80 to-slate-950 border border-cyan-500/40 rounded-2xl p-6 shadow-[0_0_25px_rgba(0,240,255,0.15)] overflow-hidden">
        <div className="absolute -top-12 -right-12 w-36 h-36 bg-cyan-500/10 rounded-full blur-2xl pointer-events-none" />
        
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-cyan-500/30 to-blue-600/30 border border-cyan-500/60 flex items-center justify-center text-cyan-300 shadow-[0_0_20px_rgba(0,240,255,0.3)]">
              <span className="text-3xl font-black">{profile.rank}</span>
            </div>
            <div>
              <h2 className="text-xl font-black text-slate-100">{profile.name}</h2>
              <p className="text-xs text-cyan-400 font-semibold">{profile.title}</p>
            </div>
          </div>
          <div className="text-end">
            <span className="text-xs text-slate-400">{t.level}</span>
            <div className="text-2xl font-black text-cyan-400">{profile.level}</div>
          </div>
        </div>

        {/* XP Bar */}
        <div className="space-y-2 mb-6">
          <div className="flex justify-between text-xs font-semibold">
            <span className="text-cyan-400 flex items-center gap-1">
              <Zap className="w-3.5 h-3.5" />
              <span>{t.xp}</span>
            </span>
            <span className="text-slate-300">{profile.xp} / {profile.maxXp} ({xpPercentage}%)</span>
          </div>
          <div className="h-3 w-full bg-slate-950 border border-slate-800 rounded-full overflow-hidden p-0.5">
            <div
              className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full transition-all duration-500 shadow-[0_0_10px_rgba(0,240,255,0.5)]"
              style={{ width: `${xpPercentage}%` }}
            />
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-3.5 flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-orange-500/15 border border-orange-500/30 flex items-center justify-center text-orange-400">
              <Flame className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs text-slate-400">{t.streak}</div>
              <div className="text-lg font-black text-slate-100">{profile.streak} <span className="text-xs font-normal text-slate-400">days</span></div>
            </div>
          </div>

          <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-3.5 flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-purple-500/15 border border-purple-500/30 flex items-center justify-center text-purple-400">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs text-slate-400">{t.rank}</div>
              <div className="text-lg font-black text-cyan-400">{t.ranks[profile.rank as keyof typeof t.ranks] || profile.rank}</div>
            </div>
          </div>
        </div>
      </div>

      {/* 7-Day Completion Chart */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5">
        <div className="flex items-center gap-2 mb-4">
          <Calendar className="w-4 h-4 text-cyan-400" />
          <h3 className="font-bold text-sm text-slate-200">{t.settingsPage.stats}</h3>
        </div>

        <div className="grid grid-cols-7 gap-2">
          {last7Days.map((day, idx) => {
            const ratio = day.total > 0 ? day.completed / day.total : 0;
            const bgClass = ratio >= 1
              ? 'bg-cyan-500 border-cyan-400 shadow-[0_0_10px_rgba(0,240,255,0.4)]'
              : ratio > 0
              ? 'bg-cyan-500/40 border-cyan-500/60'
              : 'bg-slate-950 border-slate-800';

            return (
              <div key={idx} className="flex flex-col items-center gap-2">
                <div className={`w-full h-24 rounded-xl border flex items-end justify-center pb-2 transition-all ${bgClass}`}>
                  <span className="text-[10px] font-bold text-black">{day.completed}/{day.total}</span>
                </div>
                <span className="text-[11px] font-semibold text-slate-400">{day.dayName}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
