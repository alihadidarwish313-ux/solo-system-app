import React, { useState, useEffect } from 'react';
import { Quest, QuestCategory, Language } from '../types';
import { translations } from '../i18n';
import { X, Plus, Sparkles } from 'lucide-react';
import { soundManager } from '../utils/audio';

interface QuestModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (questData: Omit<Quest, 'id' | 'createdAt' | 'completed'> & { id?: string }) => void;
  editingQuest?: Quest | null;
  language: Language;
  soundEnabled: boolean;
}

export const QuestModal: React.FC<QuestModalProps> = ({
  isOpen,
  onClose,
  onSave,
  editingQuest,
  language,
  soundEnabled
}) => {
  const t = translations[language];

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<QuestCategory>('fitness');
  const [xpReward, setXpReward] = useState<number>(40);
  const [reminderTime, setReminderTime] = useState('');
  const [linkedToAiWorkout, setLinkedToAiWorkout] = useState(false);
  const [aiTargetCount, setAiTargetCount] = useState<number>(20);

  useEffect(() => {
    if (editingQuest) {
      setTitle(editingQuest.title);
      setCategory(editingQuest.category);
      setXpReward(editingQuest.xpReward);
      setReminderTime(editingQuest.reminderTime || '');
      setLinkedToAiWorkout(editingQuest.linkedToAiWorkout);
      setAiTargetCount(editingQuest.aiTargetCount || 20);
    } else {
      setTitle('');
      setCategory('fitness');
      setXpReward(40);
      setReminderTime('');
      setLinkedToAiWorkout(false);
      setAiTargetCount(20);
    }
  }, [editingQuest, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    soundManager.playClick(soundEnabled);
    onSave({
      id: editingQuest ? editingQuest.id : undefined,
      title: title.trim(),
      category,
      xpReward: Number(xpReward) || 30,
      reminderTime: reminderTime || undefined,
      linkedToAiWorkout,
      aiTargetCount: linkedToAiWorkout ? Number(aiTargetCount) : undefined
    });
    onClose();
  };

  const categoriesList: QuestCategory[] = ['fitness', 'study', 'productivity', 'habit', 'custom'];

  return (
    <div className="fixed inset-0 z-50 bg-[#070a12]/90 backdrop-blur-md flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-slate-900 border border-cyan-500/40 rounded-2xl p-6 shadow-[0_0_30px_rgba(0,240,255,0.2)]">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-slate-100">
            {editingQuest ? t.editQuest : t.addQuest}
          </h3>
          <button
            onClick={() => {
              soundManager.playClick(soundEnabled);
              onClose();
            }}
            className="p-1 rounded-lg text-slate-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-cyan-400 mb-1">{t.title}</label>
            <input
              type="text"
              required
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="e.g. Morning Push-ups"
              className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-500 rounded-xl px-3.5 py-2.5 text-sm text-slate-100 outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-cyan-400 mb-1">{t.category}</label>
              <select
                value={category}
                onChange={e => setCategory(e.target.value as QuestCategory)}
                className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-500 rounded-xl px-3 py-2.5 text-sm text-slate-100 outline-none"
              >
                {categoriesList.map(cat => (
                  <option key={cat} value={cat}>
                    {t.categories[cat]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-cyan-400 mb-1">{t.reward}</label>
              <input
                type="number"
                min={10}
                max={500}
                value={xpReward}
                onChange={e => setXpReward(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-500 rounded-xl px-3.5 py-2.5 text-sm text-slate-100 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-cyan-400 mb-1">{t.reminder}</label>
            <input
              type="time"
              value={reminderTime}
              onChange={e => setReminderTime(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-500 rounded-xl px-3.5 py-2.5 text-sm text-slate-100 outline-none"
            />
          </div>

          <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 space-y-3">
            <label className="flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={linkedToAiWorkout}
                onChange={e => setLinkedToAiWorkout(e.target.checked)}
                className="w-4 h-4 rounded border-slate-800 text-cyan-500 focus:ring-0 accent-cyan-500"
              />
              <span className="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                <span>{t.linkAi}</span>
              </span>
            </label>

            {linkedToAiWorkout && (
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">{t.aiTargetCount}</label>
                <input
                  type="number"
                  min={5}
                  max={200}
                  value={aiTargetCount}
                  onChange={e => setAiTargetCount(Number(e.target.value))}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-100 outline-none"
                />
              </div>
            )}
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                soundManager.playClick(soundEnabled);
                onClose();
              }}
              className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-sm transition-colors"
            >
              {t.cancel}
            </button>
            <button
              type="submit"
              className="flex-1 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black font-bold text-sm transition-all shadow-[0_0_15px_rgba(0,240,255,0.3)] flex items-center justify-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>{t.save}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
