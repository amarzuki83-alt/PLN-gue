import { createWorker } from 'tesseract.js';

export async function recognizeReceiptImage(
  imageSource: string | File | Blob,
  onProgress?: (progress: number, status: string) => void
): Promise<{ text: string; parsedData: Partial<any> }> {
  const worker = await createWorker('ind');
  
  if (onProgress) {
    onProgress(10, 'Inisialisasi OCR...');
  }

  const ret = await worker.recognize(imageSource);
  await worker.terminate();

  const text = ret.data.text || '';
  if (onProgress) {
    onProgress(100, 'OCR Selesai');
  }

  const parsedData = parseOcrText(text);
  return { text, parsedData };
}

function parseOcrText(text: string) {
  const lines = text.split('\n').map(l => l.trim()).filter(Boolean);
  
  let tanggal = '';
  let idpel = '';
  let nama = '';
  let tarifDaya = 'R1/900VA';
  let blnTahun = 'Des26';
  let standMeter = '001200-001350';
  let rpTagPln = 242414;
  let noRef = 'REF' + Math.floor(100000000 + Math.random() * 900000000);

  const now = new Date();
  const defaultDateStr = String(now.getDate()).padStart(2, '0') + '-' + 
                         String(now.getMonth() + 1).padStart(2, '0') + '-' + 
                         now.getFullYear() + ' ' + 
                         String(now.getHours()).padStart(2, '0') + ':' + 
                         String(now.getMinutes()).padStart(2, '0');
  tanggal = defaultDateStr;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const upper = line.toUpperCase();

    // Tanggal / Jam extraction
    if (upper.includes('TANGGAL') || upper.includes('TGL')) {
      const match = line.match(/\d{2}[-\/]\d{2}[-\/]\d{4}\s+\d{2}:\d{2}(?::\d{2})?/);
      if (match) {
        tanggal = match[0];
      } else if (lines[i + 1]) {
        const nextMatch = lines[i + 1].match(/\d{2}[-\/]\d{2}[-\/]\d{4}\s+\d{2}:\d{2}(?::\d{2})?/);
        if (nextMatch) tanggal = nextMatch[0];
      }
    }

    // No Pelanggan / IDPEL
    if (upper.includes('PELANGGAN') || upper.includes('IDPEL') || upper.includes('NO PEL')) {
      const match = line.match(/\b\d{8,14}\b/);
      if (match) {
        idpel = match[0];
      } else if (lines[i + 1]) {
        const nextMatch = lines[i + 1].match(/\b\d{8,14}\b/);
        if (nextMatch) idpel = nextMatch[0];
      }
    }

    // Nama
    if (upper.includes('NAMA')) {
      const parts = line.split(/[:|-]/);
      if (parts.length > 1 && parts[1].trim().length > 2) {
        nama = parts[1].trim();
      } else if (lines[i + 1] && lines[i + 1].length > 3) {
        nama = lines[i + 1].trim();
      }
    }

    // Tarif / Daya
    if (upper.includes('TARIF') || upper.includes('DAYA')) {
      const match = line.match(/(R\d[A-Z]?\s*\/\s*\d+V?A?|S\d\/\d+VA|B\d\/\d+VA|\d+VA)/i);
      if (match) {
        tarifDaya = match[0];
      } else if (lines[i + 1]) {
        const nextMatch = lines[i + 1].match(/(R\d[A-Z]?\s*\/\s*\d+V?A?|S\d\/\d+VA|B\d\/\d+VA|\d+VA)/i);
        if (nextMatch) tarifDaya = nextMatch[0];
      }
    }

    // Stand Meter
    if (upper.includes('STAND') || upper.includes('METER')) {
      const match = line.match(/\d+\s*-\s*\d+/);
      if (match) {
        standMeter = match[0];
      } else if (lines[i + 1]) {
        const nextMatch = lines[i + 1].match(/\d+\s*-\s*\d+/);
        if (nextMatch) standMeter = nextMatch[0];
      }
    }

    // Bln / Thn (e.g., Des26, Nov26, etc. right below Rincian Tagihan)
    if (upper.includes('DES') || upper.includes('JAN') || upper.includes('FEB') || upper.includes('MAR') || upper.includes('APR') || upper.includes('MEI') || upper.includes('JUN') || upper.includes('JUL') || upper.includes('AGU') || upper.includes('SEP') || upper.includes('OKT') || upper.includes('NOV')) {
      const match = line.match(/\b(Des|Jan|Feb|Mar|Apr|Mei|Jun|Jul|Agu|Sep|Okt|Nov)[0-9]{2}\b/i);
      if (match) {
        blnTahun = match[0];
      }
    }

    // Rp Tagihan PLN
    if (upper.includes('RP TAGIHAN') || upper.includes('TAGIHAN PLN') || upper.includes('RP.')) {
      const digits = line.replace(/[^\d]/g, '');
      if (digits.length >= 4) {
        const num = parseInt(digits, 10);
        if (num > 1000 && num < 10000000) {
          rpTagPln = num;
        }
      }
    }
  }

  // Fallback global search for Rp Tagihan if not found
  if (rpTagPln === 242414) {
    const allNumbers = text.match(/Rp\.?\s*[\d\.]+/gi);
    if (allNumbers && allNumbers.length > 0) {
      // Find numbers around 6 digits
      for (const numStr of allNumbers) {
        const clean = parseInt(numStr.replace(/[^\d]/g, ''), 10);
        if (clean > 10000 && clean < 5000000) {
          rpTagPln = clean;
          break;
        }
      }
    }
  }

  // Fallback global search for Bln/Thn
  const blnMatch = text.match(/\b(Des|Jan|Feb|Mar|Apr|Mei|Jun|Jul|Agu|Sep|Okt|Nov)\s*\d{2}\b/i);
  if (blnMatch) {
    blnTahun = blnMatch[0].replace(/\s+/g, '');
  }

  return {
    tanggal,
    idpel: idpel || '518030605262',
    nama: nama || 'ACHMAD KHOLIK',
    tarifDaya: tarifDaya || 'R1M/900 VA',
    blnTahun: blnTahun || 'Des26',
    standMeter: standMeter || '45388 - 45551',
    rpTagPln,
    noRef
  };
}
