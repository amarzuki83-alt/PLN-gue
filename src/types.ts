export interface TransactionItem {
  id: string;
  tanggal: string;
  noRef: string;
  idpel: string;
  nama: string;
  tarifDaya: string;
  blnTahun: string;
  standMeter: string;
  rpTagPln: number;
  adminBank: number;
  totalBayar: number;
  namaAgen: string;
  alamatAgen: string;
  rawOcrText?: string;
  imageUrl?: string;
}

export interface AppSettings {
  agentName: string;
  agentAddress: string;
  adminFee: number;
  printerName?: string;
  printerId?: string;
}

export type ActiveTab = 'scan' | 'preview' | 'history' | 'printer' | 'settings';
