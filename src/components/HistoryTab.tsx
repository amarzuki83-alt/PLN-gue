import React, { useState } from 'react';
import { TransactionItem } from '../types';
import { History, Search, Printer, FileText, Trash2, Calendar } from 'lucide-react';
import { printReceiptThermal } from '../utils/bluetooth';

interface HistoryTabProps {
  history: TransactionItem[];
  onSelectTransaction: (item: TransactionItem) => void;
  onClearHistory: () => void;
  onDeleteTransaction: (id: string) => void;
}

export const HistoryTab: React.FC<HistoryTabProps> = ({
  history,
  onSelectTransaction,
  onClearHistory,
  onDeleteTransaction
}) => {
  const [searchQuery, setSearchQuery] = useState('');

  const filtered = history.filter(
    (item) =>
      item.idpel.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.nama.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.noRef.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="pb-24 pt-2 px-4 max-w-md mx-auto space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Riwayat Transaksi</h2>
          <p className="text-xs text-slate-500">Daftar struk PPOB yang tersimpan di perangkat</p>
        </div>
        {history.length > 0 && (
          <button
            onClick={() => {
              if (confirm('Hapus semua riwayat transaksi?')) {
                onClearHistory();
              }
            }}
            className="text-red-600 hover:text-red-700 p-2 rounded-xl bg-red-50 hover:bg-red-100 transition-colors text-xs font-bold flex items-center gap-1"
          >
            <Trash2 className="w-4 h-4" />
            <span>Hapus Semua</span>
          </button>
        )}
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Cari IDPEL, Nama, atau No Ref..."
          className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-2xl text-xs focus:ring-2 focus:ring-blue-500 outline-none shadow-sm"
        />
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl p-8 text-center border border-slate-200 space-y-3 mt-6">
          <div className="w-14 h-14 bg-slate-100 text-slate-400 rounded-full flex items-center justify-center mx-auto">
            <History className="w-7 h-7" />
          </div>
          <h3 className="font-bold text-slate-800 text-sm">Belum Ada Riwayat</h3>
          <p className="text-xs text-slate-500 max-w-xs mx-auto">
            Transaksi yang Anda simpan atau cetak akan otomatis tersimpan di sini.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200 hover:border-blue-300 transition-all space-y-2"
            >
              <div className="flex items-center justify-between text-xs border-b border-slate-100 pb-2">
                <span className="font-bold text-blue-900 flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  {item.tanggal}
                </span>
                <span className="bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded text-[10px]">
                  {item.noRef}
                </span>
              </div>

              <div className="flex justify-between items-start">
                <div>
                  <h4 className="font-bold text-sm text-slate-800">{item.nama}</h4>
                  <p className="text-xs text-slate-500 font-mono">IDPEL: {item.idpel}</p>
                </div>
                <div className="text-right">
                  <div className="text-xs text-slate-400">Total</div>
                  <div className="text-sm font-bold text-blue-950">Rp {item.totalBayar.toLocaleString('id-ID')}</div>
                </div>
              </div>

              <div className="flex items-center justify-end space-x-2 pt-2 border-t border-slate-100">
                <button
                  onClick={() => onDeleteTransaction(item.id)}
                  className="p-2 text-red-500 hover:text-red-700 rounded-xl hover:bg-red-50 transition-colors"
                  title="Hapus"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => onSelectTransaction(item)}
                  className="px-3 py-1.5 bg-blue-50 text-blue-700 hover:bg-blue-100 rounded-xl text-xs font-bold flex items-center gap-1 transition-colors"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>Lihat Struk</span>
                </button>
                <button
                  onClick={() => printReceiptThermal(item)}
                  className="px-3 py-1.5 bg-blue-600 text-white hover:bg-blue-700 rounded-xl text-xs font-bold flex items-center gap-1 shadow-sm transition-colors"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Cetak</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
