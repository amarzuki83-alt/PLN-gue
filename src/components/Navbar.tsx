import React, { useState, useEffect } from 'react';
import { Zap, Printer, Download } from 'lucide-react';

interface NavbarProps {
  printerConnected: boolean;
  onOpenPrinter: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ printerConnected, onOpenPrinter }) => {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isInstalled, setIsInstalled] = useState(false);

  useEffect(() => {
    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);

    if (window.matchMedia('(display-mode: standalone)').matches) {
      setIsInstalled(true);
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
    };
  }, []);

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setIsInstalled(true);
      }
      setDeferredPrompt(null);
    } else {
      alert('Untuk menginstal aplikasi di HP:\n1. Ketuk menu titik tiga (⋮) di browser Chrome Android.\n2. Pilih "Tambahkan ke Layar Utama" atau "Instal Aplikasi".');
    }
  };

  return (
    <header className="bg-gradient-to-r from-blue-700 via-blue-800 to-amber-500 text-white shadow-md sticky top-0 z-50">
      <div className="max-w-md mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <div className="w-10 h-10 rounded-xl bg-amber-400 flex items-center justify-center shadow-inner text-blue-950 font-black text-xl">
            <Zap className="w-6 h-6 fill-current animate-pulse" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight flex items-center gap-1.5">
              PLNgue <span className="text-xs bg-amber-400 text-blue-950 px-1.5 py-0.5 rounded font-bold uppercase">PPOB</span>
            </h1>
            <p className="text-xs text-blue-100 opacity-90">Struk & OCR PLN Mobile</p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          {!isInstalled && (
            <button
              onClick={handleInstallClick}
              className="flex items-center space-x-1 px-2.5 py-1.5 rounded-full text-xs font-bold bg-amber-400 hover:bg-amber-500 text-blue-950 shadow transition-all animate-bounce"
              title="Instal Aplikasi ke HP"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Instal HP</span>
            </button>
          )}

          <button
            onClick={onOpenPrinter}
            className={`flex items-center space-x-1 px-2.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
              printerConnected
                ? 'bg-emerald-500 text-white shadow-sm'
                : 'bg-white/25 hover:bg-white/35 text-white'
            }`}
            title="Status Printer Bluetooth"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>{printerConnected ? 'Printer' : 'Printer'}</span>
          </button>
        </div>
      </div>
    </header>
  );
};
