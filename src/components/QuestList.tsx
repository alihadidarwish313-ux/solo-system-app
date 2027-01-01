import React, { useState } from 'react';
import { AppData, Quest, QuestCategory } from '../types';
import { translations } from '../i18n';
import { QuestModal } from './QuestModal';
import { Plus, CheckCircle2, Circle, Trash2, Edit2, Sparkles, Clock, Filter } from 'lucide-react';
import { soundManager } from '../utils/audio';
import { addXpToProfile } from '../utils/storage';

interface QuestListProps {
  data: AppData;
  onUpdateData: (updater: (prev: AppData) => AppData) => void;
  onNavigateToAiCounter: (targetCount?: number) => void;
}

export const QuestList: React.FC<QuestListProps> = ({ data, onUpdateData, onNavigateToAiCounter }) => {
  const t = translations[data.settings.language];
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingQuest, setEditingQuest] = useState<Quest | null>(null);
  const [selectedFilter, setSelectedFilter] = useState<string>('all');

  const categories: QuestCategory[] = ['fitness', 'study', 'productivity', 'habit', 'custom'];

  const filteredQuests = data.quests.filter(quest => {
    if (selectedFilter === 'completed') return quest.completed;
    if (selectedFilter === 'pending') return !quest.completed;
    if (categories.includes(selectedFilter as QuestCategory)) return quest.category === selectedFilter;
    return true;
  });

  const toggleQuestCompletion = (questId: string) => {
    soundManager.playClick(data.settings.soundEnabled);
    onUpdateData(prev => {
      let xpGain = 0;
      const updatedQuests = prev.quests.map(q => {
        if (q.id === questId) {
          const newCompleted = !q.completed;
          if (newCompleted) {
            xpGain = q.xpReward;
            soundManager.playQuestComplete(prev.settings.soundEnabled);
          }
          return { ...q, completed: newCompleted };
        }
        return q;
      });

      let newProfile = prev.profile;
      if (xpGain > 0) {
        newProfile = addXpToProfile(prev.profile, xpGain);
        if (newProfile.level > prev.profile.level) {
          soundManager.playLevelUp(prev.settings.soundEnabled);
        }
      }

      // Update history record for today
      const todayStr = new Date().toISOString().split('T')[0];
      const completedCount = updatedQuests.filter(q => q.completed).length;
      const totalCount = updatedQuests.length;
      
      const existingHistoryIndex = prev.history.findIndex(h => h.date === todayStr);
      let newHistory = [...prev.history];
      if (existingHistoryIndex >= 0) {
        newHistory[existingHistoryIndex] = {
          date: todayStr,
          completedCount,
          totalCount,
          xpEarned: (newHistory[existingHistoryIndex].xpEarned || 0) + xpGain
        };
      } else {
        newHistory.push({
          date: todayStr,
          completedCount,
          totalCount,
          xpEarned: xpGain
        });
      }

      return {
        ...prev,
        profile: newProfile,
        quests: updatedQuests,
        history: newHistory
      };
    });
  };

  const handleDeleteQuest = (questId: string) => {
    soundManager.playClick(data.settings.soundEnabled);
    onUpdateData(prev => ({
      ...prev,
      quests: prev.quests.filter(q => q.id !== questId)
    }));
  };

  const handleSaveQuest = (questData: Omit<Quest, 'id' | 'createdAt' | 'completed'> & { id?: string }) => {
    onUpdateData(prev => {
      if (questData.id) {
        return {
          ...prev,
          quests: prev.quests.map(q => q.id === questData.id ? { ...q, ...questData } : q)
        };
      } else {
        const newQuest: Quest = {
          id: 'q_' + Math.random().toString(36).substring(2, 9),
          title: questData.title,
          category: questData.category,
          xpReward: questData.xpReward,
          completed: false,
          reminderTime: questData.reminderTime,
          linkedToAiWorkout: questData.linkedToAiWorkout,
          aiTargetCount: questData.aiTargetCount,
          createdAt: new Date().toISOString()
        };
        return {
          ...prev,
          quests: [newQuest, ...prev.quests]
        };
      }
    });
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-4 space-y-4 pb-28">
      {/* Header & Add Button */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-black text-slate-100">{t.quests}</h2>
          <p className="text-xs text-slate-400">
            {data.quests.filter(q => q.completed).length} / {data.quests.length} {t.completed}
          </p>
        </div>
        <button
          onClick={() => {
            soundManager.playClick(data.settings.soundEnabled);
            setEditingQuest(null);
            setIsModalOpen(true);
          }}
          className="px-4 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black font-bold text-xs shadow-[0_0_15px_rgba(0,240,255,0.3)] transition-all flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          <span>{t.addQuest}</span>
        </button>
      </div>

      {/* Filter Chips */}
      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">
        <button
          onClick={() => {
            soundManager.playClick(data.settings.soundEnabled);
            setSelectedFilter('all');
          }}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
            selectedFilter === 'all'
              ? 'bg-cyan-500/20 border border-cyan-500 text-cyan-300'
              : 'bg-slate-900 border border-slate-800 text-slate-400'
          }`}
        >
          <Filter className="w-3 h-3 inline mr-1" />
          <span>الكل</span>
        </button>
        <button
          onClick={() => {
            soundManager.playClick(data.settings.soundEnabled);
            setSelectedFilter('pending');
          }}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
            selectedFilter === 'pending'
              ? 'bg-cyan-500/20 border border-cyan-500 text-cyan-300'
              : 'bg-slate-900 border border-slate-800 text-slate-400'
          }`}
        >
          {t.pending}
        </button>
        <button
          onClick={() => {
            soundManager.playClick(data.settings.soundEnabled);
            setSelectedFilter('completed');
          }}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
            selectedFilter === 'completed'
              ? 'bg-cyan-500/20 border border-cyan-500 text-cyan-300'
              : 'bg-slate-900 border border-slate-800 text-slate-400'
          }`}
        >
          {t.completed}
        </button>
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => {
              soundManager.playClick(data.settings.soundEnabled);
              setSelectedFilter(cat);
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
              selectedFilter === cat
                ? 'bg-cyan-500/20 border border-cyan-500 text-cyan-300'
                : 'bg-slate-900 border border-slate-800 text-slate-400'
            }`}
          >
            {t.categories[cat]}
          </button>
        ))}
      </div>

      {/* Quests List */}
      <div className="space-y-3">
        {filteredQuests.length === 0 ? (
          <div className="text-center py-12 bg-slate-900/40 border border-slate-800 rounded-2xl">
            <p className="text-sm text-slate-400">لا توجد مهام في هذا القسم</p>
          </div>
        ) : (
          filteredQuests.map(quest => (
            <div
              key={quest.id}
              className={`bg-slate-900/90 border rounded-xl p-4 transition-all flex items-center justify-between gap-3 ${
                quest.completed
                  ? 'border-cyan-500/30 bg-slate-950/40 opacity-75'
                  : 'border-slate-800 hover:border-cyan-500/40 shadow-[0_0_15px_rgba(0,240,255,0.05)]'
              }`}
            >
              <div className="flex items-center gap-3.5 flex-1 min-w-0">
                <button
                  onClick={() => toggleQuestCompletion(quest.id)}
                  className="text-cyan-400 flex-shrink-0 transition-transform active:scale-95"
                >
                  {quest.completed ? (
                    <CheckCircle2 className="w-6 h-6 text-cyan-400 fill-cyan-500/20" />
                  ) : (
                    <Circle className="w-6 h-6 text-slate-600 hover:text-cyan-400" />
                  )}
                </button>

                <div className="min-w-0 flex-1">
                  <h4 className={`text-sm font-bold truncate ${quest.completed ? 'line-through text-slate-400' : 'text-slate-100'}`}>
                    {quest.title}
                  </h4>
                  <div className="flex items-center gap-2 mt-1 flex-wrap">
                    <span className="text-[10px] font-semibold bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 px-2 py-0.5 rounded">
                      {t.categories[quest.category]}
                    </span>
                    <span className="text-[10px] text-amber-400 font-semibold bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded">
                      +{quest.xpReward} XP
                    </span>
                    {quest.reminderTime && (
                      <span className="text-[10px] text-slate-400 flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        <span>{quest.reminderTime}</span>
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1.5 flex-shrink-0">
                {quest.linkedToAiWorkout && (
                  <button
                    onClick={() => {
                      soundManager.playClick(data.settings.soundEnabled);
                      onNavigateToAiCounter(quest.aiTargetCount || 20);
                    }}
                    className="p-2 rounded-lg bg-cyan-500/15 border border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/25 transition-colors"
                    title="فتح عداد التمارين بالذكاء الاصطناعي"
                  >
                    <Sparkles className="w-4 h-4" />
                  </button>
                )}

                <button
                  onClick={() => {
                    soundManager.playClick(data.settings.soundEnabled);
                    setEditingQuest(quest);
                    setIsModalOpen(true);
                  }}
                  className="p-2 rounded-lg bg-slate-800/80 text-slate-300 hover:text-cyan-400 transition-colors"
                >
                  <Edit2 className="w-4 h-4" />
                </button>

                <button
                  onClick={() => handleDeleteQuest(quest.id)}
                  className="p-2 rounded-lg bg-slate-800/80 text-slate-300 hover:text-red-400 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <QuestModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveQuest}
        editingQuest={editingQuest}
        language={data.settings.language}
        soundEnabled={data.settings.soundEnabled}
      />
    </div>
  );
};
