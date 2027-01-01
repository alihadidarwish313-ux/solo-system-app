import React, { useRef } from 'react';
import { AppData, Language } from '../types';
import { translations } from '../i18n';
import { X, Globe, Volume2, Vibrate, Download, Upload, RotateCcw, Shield } from 'lucide-react';
import { soundManager } from '../utils/audio';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: AppData;
  onUpdateData: (updater: (prev: AppData) => AppData) => void;
  onResetData: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  data,
  onUpdateData,
  onResetData
}) => {
  const t = translations[data.settings.language];
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  if (!isOpen) return null;

  const handleExportJson = () => {
    soundManager.playClick(data.settings.soundEnabled);
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(data, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `shadow_monolith_backup_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileReader = new FileReader();
    if (e.target.files && e.target.files[0]) {
      fileReader.readAsText(e.target.files[0], 'UTF-8');
      fileReader.onload = event => {
        try {
          const parsed = JSON.parse(event.target?.result as string) as AppData;
          if (parsed && parsed.profile && parsed.quests) {
            soundManager.playLevelUp(data.settings.soundEnabled);
            onUpdateData(() => parsed);
            alert('تم استيراد البيانات بنجاح!');
          } else {
            alert('ملف غير صالح.');
          }
        } catch (err) {
          console.error('Import error:', err);
          alert('خطأ في قراءة ملف JSON.');
        }
      };
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#070a12]/90 backdrop-blur-md flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-slate-900 border border-cyan-500/40 rounded-2xl p-6 shadow-[0_0_30px_rgba(0,240,255,0.2)] space-y-6 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
            <Shield className="w-5 h-5 text-cyan-400" />
            <span>{t.settings}</span>
          </h3>
          <button
            onClick={() => {
              soundManager.playClick(data.settings.soundEnabled);
              onClose();
            }}
            className="p-1 rounded-lg text-slate-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-4">
          {/* Language Toggle */}
          <div className="flex items-center justify-between bg-slate-950 border border-slate-800 rounded-xl p-3.5">
            <span className="text-xs font-semibold text-slate-200 flex items-center gap-2">
              <Globe className="w-4 h-4 text-cyan-400" />
              <span>{t.settingsPage.language}</span>
            </span>
            <button
              onClick={() => {
                soundManager.playClick(data.settings.soundEnabled);
                const newLang = data.settings.language === 'ar' ? 'en' : 'ar';
                onUpdateData(prev => ({
                  ...prev,
                  settings: { ...prev.settings, language: newLang }
                }));
              }}
              className="px-3 py-1.5 rounded-lg bg-cyan-500/20 border border-cyan-500/40 text-cyan-300 font-bold text-xs"
            >
              {data.settings.language === 'ar' ? 'العربية (AR)' : 'English (EN)'}
            </button>
          </div>

          {/* Sound Toggle */}
          <div className="flex items-center justify-between bg-slate-950 border border-slate-800 rounded-xl p-3.5">
            <span className="text-xs font-semibold text-slate-200 flex items-center gap-2">
              <Volume2 className="w-4 h-4 text-cyan-400" />
              <span>{t.settingsPage.sound}</span>
            </span>
            <input
              type="checkbox"
              checked={data.settings.soundEnabled}
              onChange={e => {
                soundManager.playClick(true);
                const val = e.target.checked;
                onUpdateData(prev => ({
                  ...prev,
                  settings: { ...prev.settings, soundEnabled: val }
                }));
              }}
              className="w-4 h-4 rounded border-slate-800 text-cyan-500 focus:ring-0 accent-cyan-500"
            />
          </div>

          {/* Vibration Toggle */}
          <div className="flex items-center justify-between bg-slate-950 border border-slate-800 rounded-xl p-3.5">
            <span className="text-xs font-semibold text-slate-200 flex items-center gap-2">
              <Vibrate className="w-4 h-4 text-cyan-400" />
              <span>{t.settingsPage.vibration}</span>
            </span>
            <input
              type="checkbox"
              checked={data.settings.vibrationEnabled}
              onChange={e => {
                soundManager.playClick(data.settings.soundEnabled);
                const val = e.target.checked;
                onUpdateData(prev => ({
                  ...prev,
                  settings: { ...prev.settings, vibrationEnabled: val }
                }));
              }}
              className="w-4 h-4 rounded border-slate-800 text-cyan-500 focus:ring-0 accent-cyan-500"
            />
          </div>

          {/* Data Backup / Export & Import */}
          <div className="grid grid-cols-2 gap-2 pt-2">
            <button
              onClick={handleExportJson}
              className="py-2.5 px-3 rounded-xl bg-slate-950 border border-slate-800 hover:border-cyan-500/40 text-cyan-400 font-bold text-xs flex items-center justify-center gap-2 transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>{t.settingsPage.exportJson}</span>
            </button>

            <button
              onClick={() => {
                soundManager.playClick(data.settings.soundEnabled);
                fileInputRef.current?.click();
              }}
              className="py-2.5 px-3 rounded-xl bg-slate-950 border border-slate-800 hover:border-cyan-500/40 text-cyan-400 font-bold text-xs flex items-center justify-center gap-2 transition-colors"
            >
              <Upload className="w-4 h-4" />
              <span>{t.settingsPage.importJson}</span>
            </button>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleImportJson}
              accept=".json"
              className="hidden"
            />
          </div>

          {/* Factory Reset */}
          <div className="pt-2">
            <button
              onClick={() => {
                if (window.confirm(t.settingsPage.confirmReset)) {
                  onResetData();
                  onClose();
                }
              }}
              className="w-full py-3 rounded-xl bg-red-500/15 border border-red-500/40 hover:bg-red-500/25 text-red-300 font-bold text-xs flex items-center justify-center gap-2 transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              <span>{t.settingsPage.resetData}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
