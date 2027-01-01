import React, { useState } from 'react';
import { AppData, Language } from '../types';
import { translations } from '../i18n';
import { TEMPLATES } from '../utils/storage';
import { Shield, Sparkles } from 'lucide-react';
import { soundManager } from '../utils/audio';

interface OnboardingModalProps {
  language: Language;
  soundEnabled: boolean;
  onComplete: (name: string, title: string, templateKey: string) => void;
}

export const OnboardingModal: React.FC<OnboardingModalProps> = ({ language, soundEnabled, onComplete }) => {
  const t = translations[language];
  const [name, setName] = useState('');
  const [title, setTitle] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState<string>('fitness');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    soundManager.playLevelUp(soundEnabled);
    onComplete(name.trim() || (language === 'ar' ? 'الصياد' : 'Hunter'), title.trim() || (language === 'ar' ? 'بطل الظلال' : 'Shadow Monarch'), selectedTemplate);
  };

  const templatesList = [
    { key: 'fitness', label: t.onboarding.templates.fitness },
    { key: 'student', label: t.onboarding.templates.student },
    { key: 'productivity', label: t.onboarding.templates.productivity },
    { key: 'empty', label: t.onboarding.templates.empty }
  ];

  return (
    <div className="fixed inset-0 z-50 bg-[#070a12]/95 backdrop-blur-xl flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-slate-900/90 border border-cyan-500/40 rounded-2xl p-6 shadow-[0_0_30px_rgba(0,240,255,0.2)] animate-glow">
        <div className="text-center mb-6">
          <div className="w-14 h-14 mx-auto mb-3 rounded-2xl bg-gradient-to-br from-cyan-500/25 to-blue-600/25 border border-cyan-500/50 flex items-center justify-center text-cyan-400">
            <Shield className="w-7 h-7" />
          </div>
          <h2 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500 mb-1">
            {t.onboarding.welcome}
          </h2>
          <p className="text-xs text-slate-400">{t.onboarding.subtitle}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-cyan-400 mb-1">{t.name}</label>
            <input
              type="text"
              required
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder={t.onboarding.namePlaceholder}
              className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-500 rounded-xl px-4 py-2.5 text-sm text-slate-100 outline-none transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-cyan-400 mb-1">{t.title}</label>
            <input
              type="text"
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder={t.onboarding.titlePlaceholder}
              className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-500 rounded-xl px-4 py-2.5 text-sm text-slate-100 outline-none transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-cyan-400 mb-2">{t.onboarding.templateLabel}</label>
            <div className="grid grid-cols-2 gap-2">
              {templatesList.map(tpl => (
                <button
                  type="button"
                  key={tpl.key}
                  onClick={() => {
                    soundManager.playClick(soundEnabled);
                    setSelectedTemplate(tpl.key);
                  }}
                  className={`p-3 rounded-xl border text-xs font-semibold text-start transition-all ${
                    selectedTemplate === tpl.key
                      ? 'bg-cyan-500/15 border-cyan-500 text-cyan-300 shadow-[0_0_15px_rgba(0,240,255,0.2)]'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  {tpl.label}
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            className="w-full mt-4 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-black font-extrabold text-sm tracking-wide shadow-[0_0_20px_rgba(0,240,255,0.4)] transition-all flex items-center justify-center gap-2"
          >
            <Sparkles className="w-4 h-4" />
            <span>{t.onboarding.startBtn}</span>
          </button>
        </form>
      </div>
    </div>
  );
};
