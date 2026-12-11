import { useState, useEffect } from 'react';
import { ActiveTab, TransactionItem, AppSettings } from './types';
import { Navbar } from './components/Navbar';
import { BottomNav } from './components/BottomNav';
import { ScanTab } from './components/ScanTab';
import { PreviewTab } from './components/PreviewTab';
import { HistoryTab } from './components/HistoryTab';
import { PrinterTab } from './components/PrinterTab';
import { SettingsTab } from './components/SettingsTab';
import { getSavedPrinter } from './utils/bluetooth';

const SETTINGS_KEY = 'plngue_app_settings';
const HISTORY_KEY = 'plngue_transaction_history';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('scan');
  const [settings, setSettings] = useState<AppSettings>(() => {
    try {
      const saved = localStorage.getItem(SETTINGS_KEY);
      return saved ? JSON.parse(saved) : {
        agentName: 'Loket PPOB Athar digital',
        agentAddress: 'jl Raya bapuhbandung glagah',
        adminFee: 5000
      };
    } catch {
      return {
        agentName: 'Loket PPOB Athar digital',
        agentAddress: 'jl Raya bapuhbandung glagah',
        adminFee: 5000
      };
    }
  });

  const [history, setHistory] = useState<TransactionItem[]>(() => {
    try {
      const saved = localStorage.getItem(HISTORY_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [currentItem, setCurrentItem] = useState<TransactionItem | null>(null);
  const [printerConnected, setPrinterConnected] = useState<boolean>(() => {
    return !!getSavedPrinter();
  });
  const [sharedImageFile, setSharedImageFile] = useState<File | null>(null);

  // Save settings
  const handleUpdateSettings = (newSettings: AppSettings) => {
    setSettings(newSettings);
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(newSettings));
  };

  // Save history
  const handleSaveToHistory = (item: TransactionItem) => {
    setHistory((prev) => {
      const exists = prev.find((p) => p.id === item.id);
      let updated: TransactionItem[];
      if (exists) {
        updated = prev.map((p) => (p.id === item.id ? item : p));
      } else {
        updated = [item, ...prev];
      }
      localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
      return updated;
    });
  };

  const handleClearHistory = () => {
    setHistory([]);
    localStorage.removeItem(HISTORY_KEY);
  };

  const handleDeleteTransaction = (id: string) => {
    setHistory((prev) => {
      const updated = prev.filter((item) => item.id !== id);
      localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
      return updated;
    });
  };

  // Check shared image from service worker cache (Web Share Target)
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('shared') === 'true') {
      async function fetchSharedImage() {
        try {
          const cache = await caches.open('plngue-share-target');
          const res = await cache.match('/shared-image');
          if (res) {
            const blob = await res.blob();
            const file = new File([blob], 'shared-receipt.jpg', { type: blob.type || 'image/jpeg' });
            setSharedImageFile(file);
            setActiveTab('scan');
          }
        } catch (e) {
          console.error('Error fetching shared image:', e);
        }
      }
      fetchSharedImage();
    }
  }, []);

  const handleScanComplete = (item: TransactionItem) => {
    setCurrentItem(item);
    setActiveTab('preview');
  };

  const handleSelectTransaction = (item: TransactionItem) => {
    setCurrentItem(item);
    setActiveTab('preview');
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col font-sans max-w-md mx-auto shadow-2xl relative overflow-x-hidden">
      <Navbar
        printerConnected={printerConnected}
        onOpenPrinter={() => setActiveTab('printer')}
      />

      <main className="flex-1">
        {activeTab === 'scan' && (
          <ScanTab
            settings={settings}
            onScanComplete={handleScanComplete}
            sharedImageFile={sharedImageFile}
          />
        )}
        {activeTab === 'preview' && (
          <PreviewTab
            item={currentItem}
            onUpdateItem={(updated) => setCurrentItem(updated)}
            onSaveToHistory={handleSaveToHistory}
            printerConnected={printerConnected}
          />
        )}
        {activeTab === 'history' && (
          <HistoryTab
            history={history}
            onSelectTransaction={handleSelectTransaction}
            onClearHistory={handleClearHistory}
            onDeleteTransaction={handleDeleteTransaction}
          />
        )}
        {activeTab === 'printer' && (
          <PrinterTab
            printerConnected={printerConnected}
            setPrinterConnected={setPrinterConnected}
          />
        )}
        {activeTab === 'settings' && (
          <SettingsTab
            settings={settings}
            onUpdateSettings={handleUpdateSettings}
          />
        )}
      </main>

      <BottomNav activeTab={activeTab} setActiveTab={setActiveTab} />
    </div>
  );
}
