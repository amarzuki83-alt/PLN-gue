import React from 'react';
import { Scan, FileText, History, Printer, Settings } from 'lucide-react';
import { ActiveTab } from '../types';

interface BottomNavProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({ activeTab, setActiveTab }) => {
  const tabs = [
    { id: 'scan' as ActiveTab, label: 'Scan OCR', icon: Scan },
    { id: 'preview' as ActiveTab, label: 'Struk', icon: FileText },
    { id: 'history' as ActiveTab, label: 'Riwayat', icon: History },
    { id: 'printer' as ActiveTab, label: 'Printer', icon: Printer },
    { id: 'settings' as ActiveTab, label: 'Pengaturan', icon: Settings },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 shadow-lg z-40 max-w-md mx-auto">
      <div className="grid grid-cols-5 h-16">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex flex-col items-center justify-center transition-colors ${
                isActive
                  ? 'text-blue-700 font-bold bg-blue-50/50'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Icon className={`w-5 h-5 mb-1 ${isActive ? 'stroke-[2.5px] scale-110' : 'stroke-2'}`} />
              <span className="text-[10px] tracking-tight">{tab.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
