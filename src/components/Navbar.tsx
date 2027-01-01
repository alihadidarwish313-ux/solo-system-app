import React from 'react';
import { AppData } from '../types';
import { translations } from '../i18n';
import { Shield, Settings, Globe } from 'lucide-react';
import { soundManager } from '../utils/audio';

interface NavbarProps {
  data: AppData;
  onUpdateData: (updater: (prev: AppData) => AppData) => void;
  onOpenSettings: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ data, onUpdateData, onOpenSettings }) => {
  const t = translations[data.settings.language];

  const toggleLanguage = () => {
    soundManager.playClick(data.settings.soundEnabled);
    const newLang = data.settings.language === 'ar' ? 'en' : 'ar';
    onUpdateData(prev => ({
      ...prev,
      settings: { ...prev.settings, language: newLang }
    }));
  };

  return (
    <header className="sticky top-0 z-40 bg-[#090d16]/90 backdrop-blur-md border-b border-cyan-500/20 px-4 py-3 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500/20 to-blue-600/20 border border-cyan-500/40 flex items-center justify-center text-cyan-400 shadow-[0_0_15px_rgba(0,240,255,0.2)]">
          <Shield className="w-5 h-5" />
        </div>
        <div>
          <h1 className="font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500 text-lg tracking-wide">
            {t.appName}
          </h1>
          <p className="text-xs text-slate-400">{data.profile.title}</p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="hidden sm:flex items-center gap-2 bg-slate-900/80 border border-slate-800 rounded-lg px-3 py-1.5 text-xs">
          <span className="text-cyan-400 font-bold">{t.rank}: {data.profile.rank}</span>
          <span className="text-slate-600">|</span>
          <span className="text-slate-300">{t.level} {data.profile.level}</span>
        </div>

        <button
          onClick={toggleLanguage}
          className="p-2 rounded-lg bg-slate-900/80 border border-slate-800 hover:border-cyan-500/50 text-cyan-400 transition-colors flex items-center gap-1.5 text-xs font-semibold"
          title="Toggle Language / تغيير اللغة"
        >
          <Globe className="w-4 h-4" />
          <span>{data.settings.language === 'ar' ? 'EN' : 'عربي'}</span>
        </button>

        <button
          onClick={() => {
            soundManager.playClick(data.settings.soundEnabled);
            onOpenSettings();
          }}
          className="p-2 rounded-lg bg-slate-900/80 border border-slate-800 hover:border-cyan-500/50 text-cyan-400 transition-colors"
          title={t.settings}
        >
          <Settings className="w-5 h-5" />
        </button>
      </div>
    </header>
  );
};
