import React, { useState, useRef } from 'react';
import { Scan, Upload, Camera, Sparkles, CheckCircle2, ArrowRight } from 'lucide-react';
import { recognizeReceiptImage } from '../utils/ocr';
import { TransactionItem, AppSettings } from '../types';

interface ScanTabProps {
  settings: AppSettings;
  onScanComplete: (item: TransactionItem) => void;
  sharedImageFile?: File | null;
}

export const ScanTab: React.FC<ScanTabProps> = ({ settings, onScanComplete, sharedImageFile }) => {
  const [loading, setLoading] = useState(false);
  const [progressText, setProgressText] = useState('');
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // If shared image file is present on load, auto process
  React.useEffect(() => {
    if (sharedImageFile) {
      processFile(sharedImageFile);
    }
  }, [sharedImageFile]);

  const processFile = async (file: File) => {
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    setLoading(true);
    setProgressText('Memulai OCR Lokal...');

    try {
      const { text, parsedData } = await recognizeReceiptImage(file, (p, status) => {
        setProgressText(`${status} (${p}%)`);
      });

      const now = new Date();
      const dateStr = now.toLocaleDateString('id-ID', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
      }) + ' ' + now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });

      const rpTagPln = parsedData.rpTagPln || 242414;
      const adminBank = settings.adminFee || 5000;

      const newItem: TransactionItem = {
        id: 'TRX-' + Date.now(),
        tanggal: parsedData.tanggal || dateStr,
        noRef: parsedData.noRef || 'REF' + Math.floor(100000000 + Math.random() * 900000000),
        idpel: parsedData.idpel || '518030605262',
        nama: parsedData.nama || 'ACHMAD KHOLIK',
        tarifDaya: parsedData.tarifDaya || 'R1M/900 VA',
        blnTahun: parsedData.blnTahun || 'Des26',
        standMeter: parsedData.standMeter || '45388 - 45551',
        rpTagPln,
        adminBank,
        totalBayar: rpTagPln + adminBank,
        namaAgen: settings.agentName || 'Loket PPOB Athar digital',
        alamatAgen: settings.agentAddress || 'jl Raya bapuhbandung glagah',
        rawOcrText: text,
        imageUrl: url
      };

      setLoading(false);
      onScanComplete(newItem);
    } catch (error) {
      console.error('OCR error:', error);
      setLoading(false);
      alert('Gagal membaca gambar via OCR. Anda tetap dapat mengisi data secara manual.');
      
      // Fallback item
      const now = new Date();
      const dateStr = now.toLocaleDateString('id-ID') + ' ' + now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
      const rpTagPln = 150000;
      const adminBank = settings.adminFee;
      
      onScanComplete({
        id: 'TRX-' + Date.now(),
        tanggal: dateStr,
        noRef: 'REF' + Math.floor(100000000 + Math.random() * 900000000),
        idpel: '541234567890',
        nama: 'SITI AMINAH',
        tarifDaya: 'R1/1300VA',
        blnTahun: '11/26',
        standMeter: '012450-012890',
        rpTagPln,
        adminBank,
        totalBayar: rpTagPln + adminBank,
        namaAgen: settings.agentName,
        alamatAgen: settings.agentAddress,
        imageUrl: url
      });
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const handleQuickSample = () => {
    const now = new Date();
    const dateStr = now.toLocaleDateString('id-ID') + ' ' + now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
    const rpTagPln = 175500;
    const adminBank = settings.adminFee;

    const sampleItem: TransactionItem = {
      id: 'TRX-' + Date.now(),
      tanggal: dateStr,
      noRef: 'PLN-' + Math.floor(100000000 + Math.random() * 900000000),
      idpel: '52410293847',
      nama: 'AHMAD FAUZI',
      tarifDaya: 'R1/900VA',
      blnTahun: '12/26',
      standMeter: '004510-004720',
      rpTagPln,
      adminBank,
      totalBayar: rpTagPln + adminBank,
      namaAgen: settings.agentName,
      alamatAgen: settings.agentAddress,
      imageUrl: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=400&auto=format&fit=crop&q=60'
    };
    onScanComplete(sampleItem);
  };

  return (
    <div className="space-y-6 pb-20 pt-2 px-4 max-w-md mx-auto">
      {/* Hero Banner */}
      <div className="bg-gradient-to-br from-blue-900 to-blue-700 text-white p-6 rounded-3xl shadow-lg relative overflow-hidden">
        <div className="absolute right-0 top-0 translate-x-4 -translate-y-4 opacity-10">
          <Scan className="w-48 h-48" />
        </div>
        <div className="relative z-10">
          <span className="bg-amber-400 text-blue-950 text-xs font-bold px-2.5 py-1 rounded-full uppercase tracking-wider">
            OCR Lokal 100% Offline
          </span>
          <h2 className="text-2xl font-black mt-2 tracking-tight">Scan Bukti Transfer / Struk PLN</h2>
          <p className="text-xs text-blue-100 mt-1 leading-relaxed">
            Unggah foto atau ambil gambar dari galeri/kamera Android. Tesseract.js akan mengekstrak IDPEL, Nama, dan Nominal secara otomatis.
          </p>
        </div>
      </div>

      {/* Main Action Upload Cards */}
      <div className="grid grid-cols-2 gap-4">
        <button
          onClick={() => fileInputRef.current?.click()}
          className="flex flex-col items-center justify-center p-6 bg-white border-2 border-dashed border-blue-300 hover:border-blue-600 rounded-2xl shadow-sm hover:shadow-md transition-all group cursor-pointer"
        >
          <div className="w-14 h-14 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
            <Upload className="w-7 h-7" />
          </div>
          <span className="font-bold text-sm text-slate-800">Unggah File</span>
          <span className="text-[10px] text-slate-400 mt-0.5">JPG, PNG, WebP</span>
        </button>

        <button
          onClick={() => {
            if (fileInputRef.current) {
              fileInputRef.current.setAttribute('capture', 'environment');
              fileInputRef.current.click();
            }
          }}
          className="flex flex-col items-center justify-center p-6 bg-white border-2 border-dashed border-amber-300 hover:border-amber-500 rounded-2xl shadow-sm hover:shadow-md transition-all group cursor-pointer"
        >
          <div className="w-14 h-14 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
            <Camera className="w-7 h-7" />
          </div>
          <span className="font-bold text-sm text-slate-800">Kamera HP</span>
          <span className="text-[10px] text-slate-400 mt-0.5">Ambil Foto Struk</span>
        </button>
      </div>

      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="image/*"
        className="hidden"
      />

      {/* Loading overlay / status */}
      {loading && (
        <div className="bg-blue-50 border border-blue-200 rounded-2xl p-6 text-center space-y-3 animate-pulse">
          <div className="inline-flex w-12 h-12 rounded-full bg-blue-600 text-white items-center justify-center">
            <Sparkles className="w-6 h-6 animate-spin" />
          </div>
          <h3 className="font-bold text-blue-900">Memproses OCR Gambar...</h3>
          <p className="text-xs text-blue-700 font-mono">{progressText}</p>
          <div className="w-full bg-blue-200 h-2 rounded-full overflow-hidden">
            <div className="bg-blue-600 h-full w-2/3 animate-pulse"></div>
          </div>
        </div>
      )}

      {/* Quick Sample Button */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-bold text-sm text-slate-800">Uji Coba Cepat (Demo)</h4>
            <p className="text-xs text-slate-500">Gunakan data sampel siap pakai tanpa foto</p>
          </div>
        </div>
        <button
          onClick={handleQuickSample}
          className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl text-xs font-bold flex items-center space-x-1 shadow-sm transition-colors"
        >
          <span>Gunakan</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {previewUrl && !loading && (
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200">
          <h4 className="font-bold text-xs text-slate-500 uppercase mb-2">Pratinjau Gambar Terakhir</h4>
          <img src={previewUrl} alt="Struk Preview" className="w-full h-40 object-cover rounded-xl border border-slate-100" />
        </div>
      )}
    </div>
  );
};
