import React, { useState, useEffect } from 'react';
import { AppData } from './types';
import { loadAppData, saveAppData, TEMPLATES } from './utils/storage';
import { Navbar } from './components/Navbar';
import { BottomNav, TabType } from './components/BottomNav';
import { OnboardingModal } from './components/OnboardingModal';
import { HunterCard } from './components/HunterCard';
import { QuestList } from './components/QuestList';
import { AICounter } from './components/AICounter';
import { SettingsModal } from './components/SettingsModal';

export default function App() {
  const [data, setData] = useState<AppData>(loadAppData);
  const [currentTab, setCurrentTab] = useState<TabType>('quests');
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const [aiCounterTarget, setAiCounterTarget] = useState<number | undefined>(undefined);

  // Sync state changes to localStorage
  useEffect(() => {
    saveAppData(data);
  }, [data]);

  // Sync HTML dir and lang attributes
  useEffect(() => {
    const rootEl = document.documentElement;
    const lang = data.settings.language;
    rootEl.lang = lang;
    rootEl.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [data.settings.language]);

  const handleUpdateData = (updater: (prev: AppData) => AppData) => {
    setData(updater);
  };

  const handleCompleteOnboarding = (name: string, title: string, templateKey: string) => {
    const initialQuests = TEMPLATES[templateKey] || TEMPLATES.fitness;
    setData(prev => ({
      ...prev,
      profile: {
        ...prev.profile,
        name,
        title
      },
      quests: initialQuests,
      onboarded: true
    }));
  };

  const handleResetData = () => {
    localStorage.removeItem('SHADOW_MONOLITH_DATA_V1');
    window.location.reload();
  };

  const navigateToAiCounter = (targetCount?: number) => {
    setAiCounterTarget(targetCount);
    setCurrentTab('counter');
  };

  return (
    <div className="min-h-screen bg-[#070a12] text-slate-100 flex flex-col font-['Cairo','Inter',sans-serif]">
      {!data.onboarded && (
        <OnboardingModal
          language={data.settings.language}
          soundEnabled={data.settings.soundEnabled}
          onComplete={handleCompleteOnboarding}
        />
      )}

      <Navbar
        data={data}
        onUpdateData={handleUpdateData}
        onOpenSettings={() => setIsSettingsOpen(true)}
      />

      <main className="flex-1">
        {currentTab === 'quests' && (
          <QuestList
            data={data}
            onUpdateData={handleUpdateData}
            onNavigateToAiCounter={navigateToAiCounter}
          />
        )}
        {currentTab === 'counter' && (
          <AICounter
            data={data}
            onUpdateData={handleUpdateData}
            initialTarget={aiCounterTarget}
          />
        )}
        {currentTab === 'hunter' && (
          <HunterCard data={data} />
        )}
      </main>

      <BottomNav
        currentTab={currentTab}
        onSelectTab={setCurrentTab}
        language={data.settings.language}
        soundEnabled={data.settings.soundEnabled}
      />

      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        data={data}
        onUpdateData={handleUpdateData}
        onResetData={handleResetData}
      />
    </div>
  );
}
