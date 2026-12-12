import { TransactionItem } from '../types';

export async function generateReceiptCanvas(item: TransactionItem): Promise<HTMLCanvasElement> {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D not supported');

  const scale = 2;
  const width = 400 * scale;
  const height = 630 * scale;
  canvas.width = width;
  canvas.height = height;

  ctx.scale(scale, scale);

  // Background
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, 400, 630);

  // Top accent bar
  const gradient = ctx.createLinearGradient(0, 0, 400, 0);
  gradient.addColorStop(0, '#2563eb');
  gradient.addColorStop(0.5, '#f59e0b');
  gradient.addColorStop(1, '#2563eb');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 400, 8);

  let y = 35;

  // Agent Header (Uppercase & Bold)
  const agentName = (item.namaAgen || 'LOKET PPOB ATHAR DIGITAL').toUpperCase();
  const agentAddress = (item.alamatAgen || 'JL RAYA BAPUHBANDUNG GLAGAH').toUpperCase();

  ctx.fillStyle = '#1e293b';
  ctx.font = 'bold 12px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(agentName, 200, y);

  y += 16;
  ctx.fillStyle = '#475569';
  ctx.font = 'bold 10px monospace';
  ctx.fillText(agentAddress, 200, y);

  y += 14;
  drawDashedLine(ctx, 30, y, 370, y);

  y += 22;
  // STRUK PEMBAYARAN TAGIHAN LISTRIK positioned above Tgl / Jam
  ctx.fillStyle = '#1e3a8a';
  ctx.font = 'bold 12px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('STRUK PEMBAYARAN TAGIHAN LISTRIK', 200, y);

  y += 16;
  drawDashedLine(ctx, 30, y, 370, y);

  y += 22;
  const labelX = 35;
  const colonX = 135;
  const valueX = 145;

  const drawBoldAlignedRow = (label: string, value: string, isBlue = false) => {
    ctx.textAlign = 'left';
    ctx.fillStyle = '#475569';
    ctx.font = 'bold 11px monospace';
    ctx.fillText(label, labelX, y);

    ctx.fillStyle = '#475569';
    ctx.fillText(':', colonX, y);

    ctx.fillStyle = isBlue ? '#1e3a8a' : '#0f172a';
    ctx.font = 'bold 11px monospace';
    ctx.fillText(value, valueX, y);
    y += 20;
  };

  drawBoldAlignedRow('Tgl / Jam', item.tanggal);
  drawBoldAlignedRow('No. Referensi', item.noRef);
  drawBoldAlignedRow('ID Pelanggan', item.idpel, true);
  drawBoldAlignedRow('Nama Pelanggan', item.nama.toUpperCase());
  drawBoldAlignedRow('Tarif / Daya', item.tarifDaya);
  drawBoldAlignedRow('Bln / Thn', item.blnTahun);
  drawBoldAlignedRow('Stand Meter', item.standMeter);

  y += 4;
  drawDashedLine(ctx, 30, y, 370, y);
  y += 20;

  drawBoldAlignedRow('Rp. Tagihan PLN', `Rp ${item.rpTagPln.toLocaleString('id-ID')}`);
  drawBoldAlignedRow('Biaya Admin', `Rp ${item.adminBank.toLocaleString('id-ID')}`);

  y += 4;
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(30, y);
  ctx.lineTo(370, y);
  ctx.stroke();

  y += 24;
  // Total box background
  ctx.fillStyle = '#fef3c7';
  ctx.roundRect ? ctx.roundRect(30, y - 14, 340, 28, 6) : ctx.fillRect(30, y - 14, 340, 28);
  ctx.fill();

  ctx.fillStyle = '#020617';
  ctx.font = 'bold 11px monospace';
  ctx.textAlign = 'left';
  ctx.fillText('TOTAL BAYAR', labelX, y + 3);
  ctx.fillText(':', colonX, y + 3);
  ctx.fillText(`Rp ${item.totalBayar.toLocaleString('id-ID')}`, valueX, y + 3);

  y += 26;
  drawDashedLine(ctx, 30, y, 370, y);

  y += 20;
  ctx.textAlign = 'center';
  ctx.fillStyle = '#047857';
  ctx.font = 'bold 10px monospace';
  ctx.fillText('TRANSAKSI SUKSES & LUNAS', 200, y);

  y += 16;
  ctx.fillStyle = '#475569';
  ctx.font = 'bold 10px monospace';
  ctx.fillText('Terima Kasih Atas Kepercayaan Anda', 200, y);

  y += 14;
  ctx.fillStyle = '#64748b';
  ctx.font = 'bold 9px monospace';
  ctx.fillText('Simpan struk ini sebagai bukti pembayaran yang sah.', 200, y);

  // Barcode simulation box
  y += 20;
  ctx.fillStyle = '#f1f5f9';
  ctx.fillRect(80, y, 240, 30);
  ctx.fillStyle = '#1e293b';
  ctx.font = 'bold 11px monospace';
  ctx.fillText('||| | |||| ||| || |||||| | |||', 200, y + 15);

  y += 35;
  ctx.fillStyle = '#64748b';
  ctx.font = 'bold 8px monospace';
  ctx.fillText(item.noRef, 200, y);

  return canvas;
}

function drawDashedLine(ctx: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number) {
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 1;
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.setLineDash([]);
}

export async function downloadReceiptImageFromItem(item: TransactionItem, filename = 'struk-pln.png') {
  try {
    const canvas = await generateReceiptCanvas(item);
    const dataUrl = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  } catch (error) {
    console.error('Download canvas error:', error);
    window.print();
  }
}

export async function shareReceiptImageFromItem(item: TransactionItem, filename = 'struk-pln.png'): Promise<boolean> {
  try {
    const canvas = await generateReceiptCanvas(item);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
    if (!blob) {
      window.print();
      return true;
    }

    const file = new File([blob], filename, { type: 'image/png' });

    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({
        title: 'Struk Bukti Pembayaran PLN',
        text: 'Berikut adalah struk resmi pembayaran tagihan / token listrik PLN.',
        files: [file]
      });
      return true;
    } else if (navigator.share) {
      await navigator.share({
        title: 'Struk PLN',
        text: 'Bukti pembayaran PLN sukses.'
      });
      return true;
    } else {
      await downloadReceiptImageFromItem(item, filename);
      return true;
    }
  } catch (error: any) {
    if (error.name === 'AbortError' || error.message?.includes('canceled') || error.message?.includes('cancelled')) {
      return false;
    }
    console.error('Share error:', error);
    if ((error as any).name !== 'AbortError') {
      window.print();
    }
    return false;
  }
}

export async function exportReceiptAsImage(_elementId: string, _filename = 'struk-pln.png'): Promise<string | null> {
  return null;
}

export async function downloadReceiptImage(_elementId: string, filename = 'struk-pln.png') {
  window.print();
}

export async function shareReceiptImage(_elementId: string, filename = 'struk-pln.png'): Promise<boolean> {
  window.print();
  return true;
}
