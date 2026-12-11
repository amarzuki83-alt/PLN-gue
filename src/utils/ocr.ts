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
  
  let idpel = '';
  let nama = '';
  let tarifDaya = 'R1/900VA';
  let blnTahun = '12/26';
  let standMeter = '001200-001350';
  let rpTagPln = 125000;
  let noRef = '';

  const currentYear = new Date().getFullYear().toString().slice(-2);
  const currentMonth = String(new Date().getMonth() + 1).padStart(2, '0');
  blnTahun = `${currentMonth}/${currentYear}`;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const upper = line.toUpperCase();

    // IDPEL extraction (8 to 14 digits)
    if (upper.includes('IDPEL') || upper.includes('ID PEL') || upper.includes('PELANGGAN') || upper.includes('ID')) {
      const match = line.match(/\b\d{8,14}\b/);
      if (match) {
        idpel = match[0];
      } else if (lines[i + 1]) {
        const nextMatch = lines[i + 1].match(/\b\d{8,14}\b/);
        if (nextMatch) idpel = nextMatch[0];
      }
    }

    // Nama extraction
    if (upper.includes('NAMA') || upper.includes('PLG')) {
      const parts = line.split(/[:|-]/);
      if (parts.length > 1 && parts[1].trim().length > 2) {
        nama = parts[1].trim();
      } else if (lines[i + 1] && lines[i + 1].length > 3) {
        nama = lines[i + 1].trim();
      }
    }

    // Tarif / Daya
    if (upper.includes('TARIF') || upper.includes('DAYA') || upper.includes('R1') || upper.includes('R2')) {
      const match = line.match(/(R\d\s*\/\s*\d+VA|S\d\/\d+VA|B\d\/\d+VA|\d+VA)/i);
      if (match) tarifDaya = match[0];
    }

    // BLN / THN (Enhanced Month / Year OCR parsing)
    if (upper.includes('BLN') || upper.includes('BULAN') || upper.includes('PERIODE') || upper.includes('THN') || upper.match(/\b(JAN|FEB|MAR|APR|MEI|JUN|JUL|AGU|SEP|OKT|NOV|DES)\b/i)) {
      // Look for patterns like MM/YY, MM/YYYY, MMM YY, MMMYYYY, or numbers like 10/26
      const monthYearMatch = line.match(/(\d{2}\/\d{2,4})|([A-Z]{3}\s*\/\s*\d{2,4})|([A-Z]{3}\s+\d{2,4})/i);
      if (monthYearMatch) {
        blnTahun = monthYearMatch[0].replace(/\s+/g, '').toUpperCase();
      } else {
        // Scan line for numeric period e.g. 1026 or 10/26
        const numMatch = line.match(/\b(0[1-9]|1[0-2])[\/\-](\d{2,4})\b/);
        if (numMatch) {
          blnTahun = numMatch[0];
        }
      }
    }

    // Nominal / Tagihan PLN
    if (upper.includes('RP') || upper.includes('TAG') || upper.includes('JUMLAH') || upper.includes('BAYAR')) {
      const digits = line.replace(/[^\d]/g, '');
      if (digits.length >= 4) {
        const num = parseInt(digits, 10);
        if (num > 1000 && num < 10000000) {
          rpTagPln = num;
        }
      }
    }

    // No Ref
    if (upper.includes('REF') || upper.includes('TRX') || upper.includes('TRANSAKSI')) {
      const match = line.match(/[A-Z0-9]{8,}/i);
      if (match) noRef = match[0];
    }
  }

  // General standalone fallback scan for month/year in entire text if still default
  if (!blnTahun || blnTahun === `${currentMonth}/${currentYear}`) {
    const globalMatch = text.match(/\b(0[1-9]|1[0-2])[\/\-](\d{2,4})\b/);
    if (globalMatch) {
      blnTahun = globalMatch[0];
    } else {
      const monthNameMatch = text.match(/\b(JAN|FEB|MAR|APR|MEI|JUN|JUL|AGU|SEP|OKT|NOV|DES)\s*[\/\-]?\s*(\d{2,4})\b/i);
      if (monthNameMatch) {
        blnTahun = monthNameMatch[0].toUpperCase();
      }
    }
  }

  // Fallbacks if not detected
  if (!idpel) {
    const numbers = text.match(/\b\d{10,12}\b/);
    if (numbers) idpel = numbers[0];
    else idpel = '541234567890';
  }

  if (!nama) {
    nama = 'BUDI SANTOSO';
  }

  if (!noRef) {
    noRef = 'REF' + Math.floor(100000000 + Math.random() * 900000000);
  }

  return {
    idpel,
    nama,
    tarifDaya,
    blnTahun,
    standMeter,
    rpTagPln,
    noRef
  };
}
