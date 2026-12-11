import React, { useState } from 'react';
import { TransactionItem } from '../types';
import { ReceiptCard } from './ReceiptCard';
import { Printer, Download, Share2, Save, Edit3, Check, RefreshCw } from 'lucide-react';
import { printReceiptThermal } from '../utils/bluetooth';
import { downloadReceiptImageFromItem, shareReceiptImageFromItem } from '../utils/receiptCanvas';

interface PreviewTabProps {
  item: TransactionItem | null;
  onUpdateItem: (updated: TransactionItem) => void;
  onSaveToHistory: (item: TransactionItem) => void;
  printerConnected: boolean;
}

export const PreviewTab: React.FC<PreviewTabProps> = ({
  item,
  onUpdateItem,
  onSaveToHistory,
  printerConnected
}) => {
  if (!item) {
    return (
      <div className="pb-20 pt-10 px-4 max-w-md mx-auto text-center space-y-4">
        <div className="w-20 h-20 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mx-auto">
          <Edit3 className="w-10 h-10" />
        </div>
        <h3 className="text-lg font-bold text-slate-800">Belum Ada Data Struk</h3>
        <p className="text-xs text-slate-500 max-w-xs mx-auto">
          Silakan lakukan Scan OCR terlebih dahulu pada tab Scan OCR atau gunakan data demo untuk membuat struk PLN.
        </p>
      </div>
    );
  }

  const [formData, setFormData] = useState<TransactionItem>(item);
  const [isEditing, setIsEditing] = useState(false);
  const [printing, setPrinting] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleChange = (field: keyof TransactionItem, value: any) => {
    const updated = { ...formData, [field]: value };
    if (field === 'rpTagPln' || field === 'adminBank') {
      const tag = field === 'rpTagPln' ? Number(value) : Number(formData.rpTagPln);
      const admin = field === 'adminBank' ? Number(value) : Number(formData.adminBank);
      updated.totalBayar = tag + admin;
    }
    setFormData(updated);
    onUpdateItem(updated);
  };

  const handleRandomRef = () => {
    const newRef = 'REF' + Math.floor(100000000 + Math.random() * 900000000);
    handleChange('noRef', newRef);
  };

  const handlePrint = async () => {
    setPrinting(true);
    try {
      await printReceiptThermal(formData);
      onSaveToHistory(formData);
    } catch (e) {
      console.error(e);
    } finally {
      setPrinting(false);
    }
  };

  const handleDownloadPNG = async () => {
    await downloadReceiptImageFromItem(formData, `Struk-PLN-${formData.idpel}.png`);
    onSaveToHistory(formData);
  };

  const handleSharePNG = async () => {
    await shareReceiptImageFromItem(formData, `Struk-PLN-${formData.idpel}.png`);
    onSaveToHistory(formData);
  };

  const handleSave = () => {
    setSaving(true);
    onSaveToHistory(formData);
    setTimeout(() => setSaving(false), 600);
  };

  return (
    <div className="pb-24 pt-2 px-4 max-w-md mx-auto space-y-6">
      {/* Mode toggle */}
      <div className="flex items-center justify-between bg-white p-3 rounded-2xl shadow-sm border border-slate-200">
        <div className="flex items-center space-x-2">
          <Edit3 className="w-5 h-5 text-blue-600" />
          <span className="font-bold text-sm text-slate-800">Tap-to-Edit Form</span>
        </div>
        <button
          onClick={() => setIsEditing(!isEditing)}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
            isEditing
              ? 'bg-emerald-600 text-white shadow-sm'
              : 'bg-blue-100 text-blue-700 hover:bg-blue-200'
          }`}
        >
          {isEditing ? (
            <span className="flex items-center gap-1">
              <Check className="w-3.5 h-3.5" /> Selesai Edit
            </span>
          ) : (
            'Edit Data Struk'
          )}
        </button>
      </div>

      {/* Interactive Form or Struk Preview */}
      {isEditing ? (
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200 space-y-4">
          <h3 className="font-bold text-xs text-slate-400 uppercase tracking-wider mb-2">Edit Atribut Struk</h3>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-semibold text-slate-600 block mb-1">Tanggal / Jam</label>
              <input
                type="text"
                value={formData.tanggal}
                onChange={(e) => handleChange('tanggal', e.target.value)}
                className="w-full text-xs p-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-slate-600 block mb-1 flex items-center justify-between">
                <span>No. Referensi</span>
                <button onClick={handleRandomRef} className="text-blue-600 hover:text-blue-800 text-[10px] flex items-center gap-0.5 font-bold">
                  <RefreshCw className="w-3 h-3" /> Acak
                </button>
              </label>
              <input
                type="text"
                value={formData.noRef}
                onChange={(e) => handleChange('noRef', e.target.value)}
                className="w-full text-xs p-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-semibold text-slate-600 block mb-1">ID Pelanggan (Idpel)</label>
              <input
                type="text"
                value={formData.idpel}
                onChange={(e) => handleChange('idpel', e.target.value)}
                className="w-full text-xs p-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none font-mono"
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-slate-600 block mb-1">Tarif / Daya</label>
              <input
                type="text"
                value={formData.tarifDaya}
                onChange={(e) => handleChange('tarifDaya', e.target.value)}
                className="w-full text-xs p-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="text-[11px] font-semibold text-slate-600 block mb-1">Nama Pelanggan</label>
            <input
              type="text"
              value={formData.nama}
              onChange={(e) => handleChange('nama', e.target.value)}
              className="w-full text-xs p-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none uppercase font-semibold"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-semibold text-slate-600 block mb-1">Bulan / Tahun (Bln/Thn)</label>
              <input
                type="text"
                value={formData.blnTahun}
                onChange={(e) => handleChange('blnTahun', e.target.value)}
                className="w-full text-xs p-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-slate-600 block mb-1">Stand Meter</label>
              <input
                type="text"
                value={formData.standMeter}
                onChange={(e) => handleChange('standMeter', e.target.value)}
                className="w-full text-xs p-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-semibold text-slate-600 block mb-1">Rp. Tagihan PLN</label>
              <input
                type="number"
                value={formData.rpTagPln}
                onChange={(e) => handleChange('rpTagPln', Number(e.target.value))}
                className="w-full text-xs p-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none font-bold text-blue-900"
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-slate-600 block mb-1">Admin Bank</label>
              <input
                type="number"
                value={formData.adminBank}
                onChange={(e) => handleChange('adminBank', Number(e.target.value))}
                className="w-full text-xs p-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none font-bold text-emerald-700"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-100">
            <div>
              <label className="text-[11px] font-semibold text-slate-600 block mb-1">Nama Agen Pengirim</label>
              <input
                type="text"
                value={formData.namaAgen}
                onChange={(e) => handleChange('namaAgen', e.target.value)}
                className="w-full text-xs p-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-slate-600 block mb-1">Alamat Agen</label>
              <input
                type="text"
                value={formData.alamatAgen}
                onChange={(e) => handleChange('alamatAgen', e.target.value)}
                className="w-full text-xs p-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center">
          <ReceiptCard item={formData} />
        </div>
      )}

      {/* Action Buttons */}
      <div className="space-y-3 pt-2">
        <button
          onClick={handlePrint}
          disabled={printing}
          className="w-full bg-blue-600 hover:bg-blue-700 active:scale-[0.98] text-white font-bold py-3.5 px-4 rounded-2xl shadow-md flex items-center justify-center space-x-2 transition-all cursor-pointer"
        >
          <Printer className="w-5 h-5" />
          <span>{printing ? 'Mencetak ke Printer...' : 'Cetak Thermal Printer (Bluetooth)'}</span>
        </button>

        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={handleSharePNG}
            className="bg-emerald-600 hover:bg-emerald-700 active:scale-[0.98] text-white font-bold py-3 px-3 rounded-2xl shadow-sm flex items-center justify-center space-x-1.5 transition-all text-xs cursor-pointer"
          >
            <Share2 className="w-4 h-4" />
            <span>Bagikan Gambar</span>
          </button>

          <button
            onClick={handleDownloadPNG}
            className="bg-slate-800 hover:bg-slate-900 active:scale-[0.98] text-white font-bold py-3 px-3 rounded-2xl shadow-sm flex items-center justify-center space-x-1.5 transition-all text-xs cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Simpan PNG</span>
          </button>
        </div>

        <button
          onClick={handleSave}
          disabled={saving}
          className="w-full bg-amber-400 hover:bg-amber-500 active:scale-[0.98] text-blue-950 font-bold py-3 px-4 rounded-2xl shadow-sm flex items-center justify-center space-x-2 transition-all text-xs cursor-pointer"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? 'Menyimpan...' : 'Simpan Transaksi ke Riwayat'}</span>
        </button>
      </div>
    </div>
  );
};
