import React, { useState, useEffect } from 'react';
import { Printer, CheckCircle2, AlertCircle, Bluetooth, RefreshCw } from 'lucide-react';
import { connectBluetoothPrinter, getSavedPrinter, forgetPrinter } from '../utils/bluetooth';

interface PrinterTabProps {
  printerConnected: boolean;
  setPrinterConnected: (connected: boolean) => void;
}

export const PrinterTab: React.FC<PrinterTabProps> = ({ printerConnected, setPrinterConnected }) => {
  const [savedPrinter, setSavedPrinter] = useState<{ id: string; name: string } | null>(null);
  const [connecting, setConnecting] = useState(false);

  useEffect(() => {
    const sp = getSavedPrinter();
    if (sp) setSavedPrinter(sp);
  }, []);

  const handleConnect = async () => {
    setConnecting(true);
    try {
      const res = await connectBluetoothPrinter();
      if (res) {
        setSavedPrinter({ id: res.deviceId, name: res.deviceName });
        setPrinterConnected(true);
        alert(`Berhasil terhubung ke printer: ${res.deviceName}`);
      }
    } catch (e) {
      console.error(e);
      alert('Gagal menghubungkan printer Bluetooth. Pastikan Bluetooth aktif.');
    } finally {
      setConnecting(false);
    }
  };

  const handleForget = () => {
    forgetPrinter();
    setSavedPrinter(null);
    setPrinterConnected(false);
    alert('Printer berhasil dilupakan / diputus.');
  };

  const handleTestPrint = async () => {
    const sample = {
      id: 'TEST-01',
      tanggal: new Date().toLocaleString('id-ID'),
      noRef: 'TEST999999',
      idpel: '1234567890',
      nama: 'TEST PRINTER BLUETOOTH',
      tarifDaya: 'R1/900VA',
      blnTahun: '12/26',
      standMeter: '000000-000100',
      rpTagPln: 50000,
      adminBank: 5000,
      totalBayar: 55000,
      namaAgen: 'Loket PPOB Athar digital',
      alamatAgen: 'jl Raya bapuhbandung glagah'
    };
    try {
      const { printReceiptThermal } = await import('../utils/bluetooth');
      await printReceiptThermal(sample);
      alert('Perintah cetak uji terkirim ke printer!');
    } catch (e) {
      alert('Gagal cetak uji.');
    }
  };

  return (
    <div className="pb-24 pt-2 px-4 max-w-md mx-auto space-y-6">
      <div className="bg-gradient-to-br from-slate-900 to-blue-950 text-white p-6 rounded-3xl shadow-lg relative overflow-hidden">
        <div className="absolute right-0 top-0 translate-x-4 -translate-y-4 opacity-10">
          <Printer className="w-48 h-48" />
        </div>
        <div className="relative z-10">
          <span className="bg-blue-600 text-white text-xs font-bold px-2.5 py-1 rounded-full uppercase tracking-wider">
            Web Bluetooth API
          </span>
          <h2 className="text-2xl font-black mt-2 tracking-tight">Pengaturan Printer Thermal</h2>
          <p className="text-xs text-slate-300 mt-1 leading-relaxed">
            Hubungkan printer thermal bluetooth 58mm / 80mm (seperti EPPOS, BlueTooth Printer, MTP-II, dll.) langsung dari browser Chrome Android / Desktop.
          </p>
        </div>
      </div>

      {/* Saved Printer Status Card */}
      <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200 space-y-4">
        <h3 className="font-bold text-xs text-slate-400 uppercase tracking-wider">Status Perangkat Terpasang</h3>

        {savedPrinter ? (
          <div className="space-y-3">
            <div className="flex items-center space-x-3 p-3 bg-emerald-50 border border-emerald-200 rounded-2xl">
              <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-bold text-sm text-emerald-900">{savedPrinter.name}</h4>
                <p className="text-[10px] text-emerald-700 font-mono">ID: {savedPrinter.id}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={handleTestPrint}
                className="bg-blue-600 hover:bg-blue-700 text-white py-2.5 px-4 rounded-xl text-xs font-bold shadow-sm flex items-center justify-center space-x-1.5 transition-colors"
              >
                <Printer className="w-4 h-4" />
                <span>Cetak Uji Test</span>
              </button>

              <button
                onClick={handleForget}
                className="bg-red-50 hover:bg-red-100 text-red-600 py-2.5 px-4 rounded-xl text-xs font-bold flex items-center justify-center space-x-1.5 transition-colors border border-red-200"
              >
                <span>Putuskan / Ganti</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex items-center space-x-3 p-3 bg-amber-50 border border-amber-200 rounded-2xl">
              <div className="w-10 h-10 rounded-xl bg-amber-500 text-white flex items-center justify-center">
                <AlertCircle className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-bold text-sm text-amber-900">Belum Ada Printer Tersimpan</h4>
                <p className="text-[10px] text-amber-700">Hubungkan printer bluetooth Anda untuk mulai mencetak.</p>
              </div>
            </div>

            <button
              onClick={handleConnect}
              disabled={connecting}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 px-4 rounded-xl text-xs font-bold shadow-md flex items-center justify-center space-x-2 transition-all cursor-pointer"
            >
              <Bluetooth className={`w-4 h-4 ${connecting ? 'animate-spin' : ''}`} />
              <span>{connecting ? 'Mencari Perangkat...' : 'Cari & Hubungkan Printer'}</span>
            </button>
          </div>
        )}
      </div>

      {/* Guide Note */}
      <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 text-xs text-blue-900 space-y-2">
        <h4 className="font-bold">Tips Koneksi Printer Bluetooth:</h4>
        <ul className="list-disc pl-4 space-y-1 text-[11px] text-blue-800">
          <li>Pastikan Bluetooth HP Anda aktif dan printer dalam keadaan menyala.</li>
          <li>Gunakan Google Chrome (Android / Desktop).</li>
          <li>Jika tidak terdeteksi, lakukan pairing bluetooth sistem terlebih dahulu melalui Pengaturan HP.</li>
        </ul>
      </div>
    </div>
  );
};
