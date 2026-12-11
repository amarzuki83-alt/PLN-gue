import React from 'react';
import { TransactionItem } from '../types';
import { Zap } from 'lucide-react';

interface ReceiptCardProps {
  item: TransactionItem;
  id?: string;
}

export const ReceiptCard: React.FC<ReceiptCardProps> = ({ item, id = 'receipt-print-area' }) => {
  return (
    <div
      id={id}
      style={{
        backgroundColor: '#ffffff',
        color: '#0f172a',
        fontFamily: 'monospace',
        fontSize: '12px',
        width: '320px',
        margin: '0 auto',
        padding: '24px',
        borderRadius: '16px',
        boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1)',
        border: '1px solid #e2e8f0',
        position: 'relative',
        overflow: 'hidden'
      }}
    >
      {/* Top accent bar */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: '8px',
          background: 'linear-gradient(to right, #2563eb, #f59e0b, #2563eb)'
        }}
      ></div>

      {/* Agent Header */}
      <div style={{ textAlign: 'center', marginBottom: '12px', paddingTop: '4px' }}>
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '36px',
            height: '36px',
            borderRadius: '9999px',
            backgroundColor: '#dbeafe',
            color: '#1d4ed8',
            marginBottom: '4px'
          }}
        >
          <Zap style={{ width: '18px', height: '18px', fill: 'currentColor' }} />
        </div>
        <h3 style={{ fontSize: '13px', fontWeight: 'bold', color: '#1e293b', margin: '0 0 2px 0' }}>
          {item.namaAgen || 'Loket PPOB Athar digital'}
        </h3>
        <p style={{ fontSize: '10px', color: '#64748b', margin: 0 }}>{item.alamatAgen || 'jl Raya bapuhbandung glagah'}</p>
      </div>

      <div style={{ borderTop: '1px dashed #cbd5e1', margin: '10px 0' }}></div>

      {/* STRUK PEMBAYARAN TAGIHAN LISTRIK positioned above Tgl / Jam */}
      <div style={{ textAlign: 'center', marginBottom: '10px' }}>
        <h2 style={{ fontSize: '12px', fontWeight: 'bold', letterSpacing: '0.05em', color: '#1e3a8a', margin: 0, textTransform: 'uppercase' }}>
          STRUK PEMBAYARAN TAGIHAN LISTRIK
        </h2>
      </div>

      <div style={{ borderTop: '1px dashed #cbd5e1', margin: '10px 0' }}></div>

      {/* Detail rows with explicit colon separator */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '5px', fontSize: '11px', color: '#1e293b' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span style={{ color: '#64748b' }}>Tgl / Jam</span>
          <span style={{ fontWeight: 600 }}>: {item.tanggal}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span style={{ color: '#64748b' }}>No. Referensi</span>
          <span style={{ fontWeight: 600 }}>: {item.noRef}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span style={{ color: '#64748b' }}>ID Pelanggan</span>
          <span style={{ fontWeight: 'bold', color: '#1e3a8a' }}>: {item.idpel}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span style={{ color: '#64748b' }}>Nama Pelanggan</span>
          <span style={{ fontWeight: 600, textAlign: 'right', maxWidth: '170px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            : {item.nama}
          </span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span style={{ color: '#64748b' }}>Tarif / Daya</span>
          <span>: {item.tarifDaya}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span style={{ color: '#64748b' }}>Bln / Thn</span>
          <span>: {item.blnTahun}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span style={{ color: '#64748b' }}>Stand Meter</span>
          <span>: {item.standMeter}</span>
        </div>
      </div>

      <div style={{ borderTop: '1px dashed #cbd5e1', margin: '10px 0' }}></div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '5px', fontSize: '11px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span style={{ color: '#64748b' }}>Rp. Tagihan PLN</span>
          <span>: Rp {item.rpTagPln.toLocaleString('id-ID')}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span style={{ color: '#64748b' }}>Biaya Admin Bank</span>
          <span>: Rp {item.adminBank.toLocaleString('id-ID')}</span>
        </div>
      </div>

      <div style={{ borderTop: '2px solid #0f172a', margin: '8px 0' }}></div>

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          fontSize: '12px',
          fontWeight: 'bold',
          color: '#020617',
          padding: '6px 8px',
          backgroundColor: '#fef3c7',
          borderRadius: '8px'
        }}
      >
        <span>TOTAL BAYAR</span>
        <span>: Rp {item.totalBayar.toLocaleString('id-ID')}</span>
      </div>

      <div style={{ borderTop: '1px dashed #cbd5e1', margin: '10px 0' }}></div>

      <div style={{ textAlign: 'center', fontSize: '10px', color: '#64748b', lineHeight: '1.4' }}>
        <p style={{ fontWeight: 'bold', color: '#047857', margin: '0 0 2px 0' }}>TRANSAKSI SUKSES & LUNAS</p>
        <p style={{ margin: '0 0 2px 0' }}>Terima Kasih Atas Kepercayaan Anda</p>
        <p style={{ fontSize: '9px', opacity: 0.75, margin: 0 }}>Simpan struk ini sebagai bukti pembayaran yang sah.</p>

        <div
          style={{
            marginTop: '10px',
            fontFamily: 'monospace',
            letterSpacing: '3px',
            fontSize: '9px',
            backgroundColor: '#f1f5f9',
            padding: '4px',
            borderRadius: '4px',
            color: '#334155'
          }}
        >
          ||| | |||| ||| || |||||| | |||
          <div style={{ fontSize: '8px', color: '#94a3b8', marginTop: '2px' }}>{item.noRef}</div>
        </div>
      </div>
    </div>
  );
};
