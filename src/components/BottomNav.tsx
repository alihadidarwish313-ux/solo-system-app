import React from 'react';
import { Language } from '../types';
import { translations } from '../i18n';
import { CheckSquare, Camera, User } from 'lucide-react';
import { soundManager } from '../utils/audio';

export type TabType = 'quests' | 'counter' | 'hunter';

interface BottomNavProps {
  currentTab: TabType;
  onSelectTab: (tab: TabType) => void;
  language: Language;
  soundEnabled: boolean;
}

export const BottomNav: React.FC<BottomNavProps> = ({ currentTab, onSelectTab, language, soundEnabled }) => {
  const t = translations[language];

  const tabs = [
    { id: 'quests' as TabType, label: t.quests, icon: CheckSquare },
    { id: 'counter' as TabType, label: t.aiCounter, icon: Camera },
    { id: 'hunter' as TabType, label: t.hunterCard, icon: User }
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-[#090d16]/95 backdrop-blur-md border-t border-cyan-500/20 px-4 py-2 flex justify-around items-center">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = currentTab === tab.id;
        return (
          <button
            key={tab.id}
            onClick={() => {
              soundManager.playClick(soundEnabled);
              onSelectTab(tab.id);
            }}
            className={`flex flex-col items-center gap-1 px-4 py-1.5 rounded-xl transition-all duration-200 ${
              isActive
                ? 'text-cyan-400 bg-cyan-500/10 border border-cyan-500/30 shadow-[0_0_15px_rgba(0,240,255,0.15)]'
                : 'text-slate-400 hover:text-slate-200 border border-transparent'
            }`}
          >
            <Icon className={`w-5 h-5 ${isActive ? 'scale-110' : ''} transition-transform`} />
            <span className="text-xs font-semibold tracking-wide">{tab.label}</span>
          </button>
        );
      })}
    </nav>
  );
};
