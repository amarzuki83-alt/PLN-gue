import { TransactionItem } from '../types';

const PRINTER_STORAGE_KEY = 'plngue_saved_printer_id';

export async function connectBluetoothPrinter(): Promise<{ deviceName: string; deviceId: string } | null> {
  const nav = navigator as any;
  if (!nav.bluetooth) {
    alert('Web Bluetooth tidak didukung di browser ini. Gunakan Google Chrome di Android atau Desktop (HTTPS).');
    return null;
  }

  try {
    const device = await nav.bluetooth.requestDevice({
      acceptAllDevices: true,
      optionalServices: [
        '000018f0-0000-1000-8000-00805f9b34fb',
        'e7810a71-73ae-499d-8c15-faa9aef0c3f2',
        '49535343-fe7d-4ae5-8fa9-9fafd205e455',
        '00001101-0000-1000-8000-00805f9b34fb' // Serial Port Profile
      ]
    });

    if (device && device.id) {
      localStorage.setItem(PRINTER_STORAGE_KEY, JSON.stringify({ id: device.id, name: device.name || 'Thermal Printer' }));
      return { deviceName: device.name || 'Thermal Printer', deviceId: device.id };
    }
    return null;
  } catch (error: any) {
    console.error('Bluetooth connection error:', error);
    if (error.name === 'SecurityError') {
      alert('Akses Bluetooth memerlukan izin penuh atau browser Chrome utama di HP Android (bukan dalam mode sandbox terbatas).');
    } else if (error.name !== 'NotFoundError') {
      alert('Gagal menghubungkan printer Bluetooth: ' + (error.message || error));
    }
    return null;
  }
}

export function getSavedPrinter() {
  try {
    const saved = localStorage.getItem(PRINTER_STORAGE_KEY);
    return saved ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
}

export function forgetPrinter() {
  localStorage.removeItem(PRINTER_STORAGE_KEY);
}

export async function printReceiptThermal(item: TransactionItem): Promise<boolean> {
  const nav = navigator as any;
  if (!nav.bluetooth) {
    alert('Web Bluetooth tidak didukung. Membuka dialog cetak standar.');
    window.print();
    return true;
  }

  try {
    const device = await nav.bluetooth.requestDevice({
      acceptAllDevices: true,
      optionalServices: [
        '000018f0-0000-1000-8000-00805f9b34fb',
        'e7810a71-73ae-499d-8c15-faa9aef0c3f2',
        '49535343-fe7d-4ae5-8fa9-9fafd205e455',
        '00001101-0000-1000-8000-00805f9b34fb'
      ]
    });

    const server = await device.gatt?.connect();
    if (!server) throw new Error('Gagal terhubung ke GATT Server printer.');

    let characteristic: any = null;
    const services = await server.getPrimaryServices();
    
    for (const service of services) {
      try {
        const characteristics = await service.getCharacteristics();
        for (const char of characteristics) {
          if (char.properties.write || char.properties.writeWithoutResponse) {
            characteristic = char;
            break;
          }
        }
        if (characteristic) break;
      } catch (e) {
        console.warn('Skip service error:', e);
      }
    }

    if (!characteristic) {
      throw new Error('Tidak ditemukan GATT Characteristic untuk penulisan printer.');
    }

    const encoder = new TextEncoder();
    const ESC = '\x1B';
    const GS = '\x1D';
    
    let commands = '';
    commands += ESC + '@'; // Initialize printer
    
    // Header
    commands += ESC + '\x61\x01'; // Align center
    commands += `${item.namaAgen}\n`;
    commands += `${item.alamatAgen}\n`;
    commands += '--------------------------------\n';
    
    // STRUK PEMBAYARAN TAGIHAN LISTRIK positioned above Tgl / Jam
    commands += ESC + '\x21\x20'; // Emphasized
    commands += 'STRUK PEMBAYARAN\nTAGIHAN LISTRIK\n';
    commands += ESC + '\x21\x00'; // Normal font
    commands += '--------------------------------\n';
    
    // Details with aligned colon
    commands += ESC + '\x61\x00'; // Align left
    commands += `Tgl / Jam   : ${item.tanggal}\n`;
    commands += `No. Ref     : ${item.noRef}\n`;
    commands += `ID Pelanggan: ${item.idpel}\n`;
    commands += `Nama        : ${item.nama}\n`;
    commands += `Tarif / Daya: ${item.tarifDaya}\n`;
    commands += `Bln / Thn   : ${item.blnTahun}\n`;
    commands += `Stand Meter : ${item.standMeter}\n`;
    commands += '--------------------------------\n';
    
    commands += `Rp. Tagihan : Rp ${item.rpTagPln.toLocaleString('id-ID')}\n`;
    commands += `Admin Bank  : Rp ${item.adminBank.toLocaleString('id-ID')}\n`;
    commands += '--------------------------------\n';
    commands += ESC + '\x21\x10'; // Bold
    commands += `TOTAL BAYAR : Rp ${item.totalBayar.toLocaleString('id-ID')}\n`;
    commands += ESC + '\x21\x00'; // Normal font
    commands += '--------------------------------\n';
    commands += ESC + '\x61\x01'; // Center
    commands += 'TRANSAKSI LUNAS & BERHASIL\n';
    commands += 'TERIMA KASIH\n\n\n';
    commands += GS + '\x56\x41\x10'; // Cut paper

    const data = encoder.encode(commands);
    
    const chunkSize = 512;
    for (let i = 0; i < data.length; i += chunkSize) {
      const chunk = data.slice(i, i + chunkSize);
      if (characteristic.writeValue) {
        await characteristic.writeValue(chunk);
      } else if (characteristic.writeValueWithoutResponse) {
        await characteristic.writeValueWithoutResponse(chunk);
      }
    }

    return true;
  } catch (error: any) {
    console.error('Print error:', error);
    if (error.name !== 'NotFoundError' && error.name !== 'AbortError') {
      alert('Gagal mencetak via Bluetooth: ' + (error.message || error) + '. Membuka dialog cetak standar.');
      window.print();
    }
    return false;
  }
}
