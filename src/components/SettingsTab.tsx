import React, { useState, useEffect } from 'react';
import { AppSettings } from '../types';
import { Settings, Save, CheckCircle2, RotateCcw, Download, Smartphone } from 'lucide-react';

interface SettingsTabProps {
  settings: AppSettings;
  onUpdateSettings: (newSettings: AppSettings) => void;
}

export const SettingsTab: React.FC<SettingsTabProps> = ({ settings, onUpdateSettings }) => {
  const [formData, setFormData] = useState<AppSettings>(settings);
  const [savedMsg, setSavedMsg] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);

  useEffect(() => {
    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
    };
  }, []);

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setDeferredPrompt(null);
      }
    } else {
      alert('Cara Instal Aplikasi ke Layar Utama HP:\n1. Buka menu titik tiga (⋮) di pojok kanan atas browser Chrome Android.\n2. Pilih menu "Tambahkan ke Layar Utama" (Add to Home Screen) atau "Instal Aplikasi".\n3. Aplikasi PLNgue akan terpasang di HP Anda seperti aplikasi native!');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateSettings(formData);
    setSavedMsg(true);
    setTimeout(() => setSavedMsg(false), 2000);
  };

  const handleReset = () => {
    const defaults: AppSettings = {
      agentName: 'Loket PPOB Athar digital',
      agentAddress: 'jl Raya bapuhbandung glagah',
      adminFee: 5000
    };
    setFormData(defaults);
    onUpdateSettings(defaults);
    alert('Pengaturan dikembalikan ke default.');
  };

  return (
    <div className="pb-24 pt-2 px-4 max-w-md mx-auto space-y-6">
      <div className="bg-gradient-to-br from-blue-700 to-indigo-900 text-white p-6 rounded-3xl shadow-lg relative overflow-hidden">
        <div className="absolute right-0 top-0 translate-x-4 -translate-y-4 opacity-10">
          <Settings className="w-48 h-48" />
        </div>
        <div className="relative z-10">
          <span className="bg-amber-400 text-blue-950 text-xs font-bold px-2.5 py-1 rounded-full uppercase tracking-wider">
            Konfigurasi PPOB & PWA
          </span>
          <h2 className="text-2xl font-black mt-2 tracking-tight">Pengaturan & Instalasi HP</h2>
          <p className="text-xs text-blue-100 mt-1 leading-relaxed">
            Atur nama agen, alamat agen, biaya admin, serta instal aplikasi ini ke layar utama HP Android Anda.
          </p>
        </div>
      </div>

      {/* PWA Install Banner */}
      <div className="bg-gradient-to-r from-amber-400 to-amber-500 rounded-2xl p-4 shadow-md text-blue-950 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-blue-950 text-amber-400 flex items-center justify-center">
            <Smartphone className="w-6 h-6" />
          </div>
          <div>
            <h4 className="font-bold text-sm">Instal PLNgue ke HP</h4>
            <p className="text-[11px] opacity-90">Akses cepat seperti aplikasi native</p>
          </div>
        </div>
        <button
          onClick={handleInstallClick}
          className="bg-blue-950 hover:bg-blue-900 text-amber-400 px-4 py-2.5 rounded-xl text-xs font-bold flex items-center space-x-1 shadow transition-transform active:scale-95 cursor-pointer"
        >
          <Download className="w-4 h-4" />
          <span>Instal</span>
        </button>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200 space-y-4">
        <div>
          <label className="text-xs font-bold text-slate-700 block mb-1">Nama Agen Pengirim</label>
          <input
            type="text"
            value={formData.agentName}
            onChange={(e) => setFormData({ ...formData, agentName: e.target.value })}
            className="w-full text-xs p-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none font-semibold"
            placeholder="Cth: Loket PPOB Athar digital"
            required
          />
        </div>

        <div>
          <label className="text-xs font-bold text-slate-700 block mb-1">Alamat Agen</label>
          <input
            type="text"
            value={formData.agentAddress}
            onChange={(e) => setFormData({ ...formData, agentAddress: e.target.value })}
            className="w-full text-xs p-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none"
            placeholder="Cth: jl Raya bapuhbandung glagah"
            required
          />
        </div>

        <div>
          <label className="text-xs font-bold text-slate-700 block mb-1">Default Biaya Admin Bank (Rp)</label>
          <input
            type="number"
            value={formData.adminFee}
            onChange={(e) => setFormData({ ...formData, adminFee: Number(e.target.value) })}
            className="w-full text-xs p-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none font-bold text-blue-900"
            required
          />
        </div>

        <div className="pt-2 flex items-center space-x-3">
          <button
            type="submit"
            className="flex-1 bg-blue-600 hover:bg-blue-700 active:scale-[0.98] text-white font-bold py-3 px-4 rounded-xl shadow-md flex items-center justify-center space-x-2 transition-all cursor-pointer text-xs"
          >
            <Save className="w-4 h-4" />
            <span>Simpan Pengaturan</span>
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="bg-slate-100 hover:bg-slate-200 text-slate-700 p-3 rounded-xl flex items-center justify-center transition-colors"
            title="Reset Default"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>

        {savedMsg && (
          <div className="flex items-center space-x-2 p-3 bg-emerald-50 text-emerald-800 rounded-xl text-xs font-bold justify-center">
            <CheckCircle2 className="w-4 h-4" />
            <span>Pengaturan berhasil disimpan!</span>
          </div>
        )}
      </form>
    </div>
  );
};
