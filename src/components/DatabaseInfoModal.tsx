import React, { useState } from 'react';
import {
  X,
  Database,
  Download,
  ShieldCheck,
  HardDrive,
  Cpu,
  Layers,
  Key,
  Code,
  Check,
  RefreshCw,
} from 'lucide-react';
import {
  getSchoolDatabase,
  getDatabaseMetadata,
  resetDatabaseToDefaults,
} from '../utils/schoolDatabase';

interface DatabaseInfoModalProps {
  isOpen: boolean;
  onClose: () => void;
  onShowToast: (msg: string) => void;
}

export const DatabaseInfoModal: React.FC<DatabaseInfoModalProps> = ({
  isOpen,
  onClose,
  onShowToast,
}) => {
  const [showRawJson, setShowRawJson] = useState(false);
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const db = getSchoolDatabase();
  const meta = getDatabaseMetadata();
  const rawString = JSON.stringify(db, null, 2);

  const handleDownloadBackup = () => {
    try {
      const blob = new Blob([rawString], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `PrashnaSetu_Database_Backup_${new Date().toISOString().split('T')[0]}.json`;
      a.click();
      URL.revokeObjectURL(url);
      onShowToast('📥 Downloaded school database backup JSON.');
    } catch (e) {
      console.error(e);
      onShowToast('Failed to download backup.');
    }
  };

  const handleCopyJson = () => {
    navigator.clipboard.writeText(rawString);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    onShowToast('📋 Copied database JSON to clipboard.');
  };

  const handleReset = () => {
    if (confirm('Clear database to completely empty state? This removes all stored faculty accounts and resets to fresh state.')) {
      resetDatabaseToDefaults();
      onShowToast('Database cleared to clean slate.');
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-3xl shadow-2xl border border-stone-200 w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="bg-gradient-to-r from-stone-900 via-slate-900 to-amber-950 px-6 py-4 text-white flex items-center justify-between border-b border-amber-500/20">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center font-bold">
              <Database className="w-4 h-4 text-emerald-400" />
            </div>
            <div>
              <h3 className="font-serif font-bold text-base text-amber-200">
                Database Architecture &amp; Storage Details
              </h3>
              <p className="text-xs text-stone-300">
                Where and how PrashnaSetu stores your school, faculty, and examination data
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            className="p-1 rounded-lg bg-white/10 hover:bg-white/20 text-stone-300"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-6 text-xs text-stone-700">
          {/* Main Storage Answer Card */}
          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-950 space-y-2">
            <div className="flex items-center gap-2 font-bold text-sm text-amber-900">
              <HardDrive className="w-4 h-4 text-amber-700" />
              <span>Where is the Database Currently Stored?</span>
            </div>
            <p className="text-xs leading-relaxed">
              Your database is stored in the <strong>Client-Side Browser Storage Engine (HTML5 LocalStorage)</strong> directly on your computer or device.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 text-[11px] font-mono">
              <div className="p-2 rounded-lg bg-white/80 border border-amber-200">
                <span className="font-bold text-amber-900 block font-sans">School &amp; Faculty Roster Key:</span>
                <code>{meta.storageKey}</code>
              </div>
              <div className="p-2 rounded-lg bg-white/80 border border-amber-200">
                <span className="font-bold text-amber-900 block font-sans">Exam Papers Key:</span>
                <code>examcraft_saved_papers</code>
              </div>
            </div>
          </div>

          {/* Database Specs Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3 rounded-xl bg-stone-50 border border-stone-200">
              <span className="text-[10px] uppercase font-bold text-stone-400 block">Total Users</span>
              <span className="font-serif font-black text-lg text-slate-900">{meta.totalUsers} Members</span>
              <span className="text-[10px] text-stone-500 block mt-0.5">Principal + Faculty</span>
            </div>
            <div className="p-3 rounded-xl bg-stone-50 border border-stone-200">
              <span className="text-[10px] uppercase font-bold text-stone-400 block">Storage Size</span>
              <span className="font-serif font-black text-lg text-slate-900">{meta.sizeKb} KB</span>
              <span className="text-[10px] text-emerald-600 font-semibold block mt-0.5">Ultra-Lightweight</span>
            </div>
            <div className="p-3 rounded-xl bg-stone-50 border border-stone-200">
              <span className="text-[10px] uppercase font-bold text-stone-400 block">Persistence</span>
              <span className="font-serif font-black text-lg text-emerald-700">Permanent</span>
              <span className="text-[10px] text-stone-500 block mt-0.5">Survives reloads</span>
            </div>
            <div className="p-3 rounded-xl bg-stone-50 border border-stone-200">
              <span className="text-[10px] uppercase font-bold text-stone-400 block">Cloud Status</span>
              <span className="font-serif font-black text-lg text-amber-700">Local / Offline</span>
              <span className="text-[10px] text-stone-500 block mt-0.5">Zero Cloud Leak</span>
            </div>
          </div>

          {/* Role Counts */}
          <div className="p-3 rounded-xl border border-stone-200 bg-stone-50 space-y-2">
            <div className="font-bold text-slate-800">Faculty Roster Composition in DB:</div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-xs">
              <div className="p-2 rounded-lg bg-amber-100 text-amber-900 border border-amber-200">
                <span className="font-bold block">{meta.roleCounts.principal} Principal</span>
              </div>
              <div className="p-2 rounded-lg bg-sky-100 text-sky-900 border border-sky-200">
                <span className="font-bold block">{meta.roleCounts.vice_principal} Vice Principal</span>
              </div>
              <div className="p-2 rounded-lg bg-purple-100 text-purple-900 border border-purple-200">
                <span className="font-bold block">{meta.roleCounts.hod} HODs</span>
              </div>
              <div className="p-2 rounded-lg bg-emerald-100 text-emerald-900 border border-emerald-200">
                <span className="font-bold block">{meta.roleCounts.teacher} Teachers</span>
              </div>
            </div>
          </div>

          {/* Cloud Upgrade Notice */}
          <div className="p-3.5 rounded-xl border border-stone-200 bg-stone-50 space-y-1.5">
            <div className="font-bold text-slate-800 flex items-center gap-1.5">
              <Cpu className="w-4 h-4 text-indigo-600" />
              <span>Multi-Device Synchronization (Cloud Upgrade)</span>
            </div>
            <p className="text-[11px] text-stone-600 leading-relaxed">
              If teachers in different rooms or classrooms need to share examination papers and rosters in real-time across multiple physical devices simultaneously, the database can be connected to <strong>Google Firebase Firestore</strong> or <strong>PostgreSQL</strong>.
            </p>
          </div>

          {/* Raw JSON Toggle & Viewer */}
          <div className="space-y-2 border-t border-stone-200 pt-3">
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => setShowRawJson(!showRawJson)}
                className="font-bold text-indigo-700 hover:text-indigo-900 flex items-center gap-1.5 text-xs"
              >
                <Code className="w-3.5 h-3.5" />
                <span>{showRawJson ? 'Hide Raw Database JSON' : 'Inspect Raw Database JSON'}</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyJson}
                  className="px-2.5 py-1 rounded-lg border border-stone-200 hover:bg-stone-50 font-semibold text-[11px] flex items-center gap-1"
                >
                  {copied ? <Check className="w-3 h-3 text-emerald-600" /> : null}
                  <span>{copied ? 'Copied' : 'Copy JSON'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadBackup}
                  className="px-3 py-1 rounded-lg bg-slate-900 text-white hover:bg-slate-800 font-bold text-[11px] flex items-center gap-1"
                >
                  <Download className="w-3 h-3 text-amber-400" />
                  <span>Download Backup JSON</span>
                </button>
              </div>
            </div>

            {showRawJson && (
              <pre className="bg-slate-950 text-emerald-400 p-3 rounded-xl text-[10px] font-mono max-h-56 overflow-y-auto border border-stone-800">
                {rawString}
              </pre>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-stone-50 border-t border-stone-200 flex items-center justify-between text-xs">
          <button
            type="button"
            onClick={handleReset}
            className="text-stone-400 hover:text-rose-600 text-[11px] font-semibold flex items-center gap-1"
          >
            <RefreshCw className="w-3 h-3" />
            <span>Clear Database Data</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-slate-900 text-white font-bold hover:bg-slate-800 transition"
          >
            Close Inspector
          </button>
        </div>
      </div>
    </div>
  );
};
