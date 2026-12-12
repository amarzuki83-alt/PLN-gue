import React from 'react';
import { TransactionItem } from '../types';
import { Zap } from 'lucide-react';

interface ReceiptCardProps {
  item: TransactionItem;
  id?: string;
}

export const ReceiptCard: React.FC<ReceiptCardProps> = ({ item, id = 'receipt-print-area' }) => {
  const agentName = (item.namaAgen || 'LOKET PPOB ATHAR DIGITAL').toUpperCase();
  const agentAddress = (item.alamatAgen || 'JL RAYA BAPUHBANDUNG GLAGAH').toUpperCase();

  return (
    <div
      id={id}
      style={{
        backgroundColor: '#ffffff',
        color: '#0f172a',
        fontFamily: 'monospace',
        fontSize: '12px',
        fontWeight: 'bold',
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
      <div style={{ textAlign: 'center', marginBottom: '10px', paddingTop: '4px' }}>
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
        <h3 style={{ fontSize: '13px', fontWeight: 'bold', color: '#1e293b', margin: '0 0 2px 0', textTransform: 'uppercase' }}>
          {agentName}
        </h3>
        <p style={{ fontSize: '10px', fontWeight: 'bold', color: '#64748b', margin: 0, textTransform: 'uppercase' }}>{agentAddress}</p>
      </div>

      <div style={{ borderTop: '1px dashed #cbd5e1', margin: '10px 0' }}></div>

      {/* STRUK PEMBAYARAN TAGIHAN LISTRIK positioned above Tgl / Jam */}
      <div style={{ textAlign: 'center', marginBottom: '10px' }}>
        <h2 style={{ fontSize: '12px', fontWeight: 'bold', letterSpacing: '0.05em', color: '#1e3a8a', margin: 0, textTransform: 'uppercase' }}>
          STRUK PEMBAYARAN TAGIHAN LISTRIK
        </h2>
      </div>

      <div style={{ borderTop: '1px dashed #cbd5e1', margin: '10px 0' }}></div>

      {/* Detail rows with aligned colons using CSS grid - all bold */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '11px', fontWeight: 'bold', color: '#1e293b' }}>
        {[
          { label: 'Tgl / Jam', value: item.tanggal },
          { label: 'No. Referensi', value: item.noRef },
          { label: 'ID Pelanggan', value: item.idpel, blue: true },
          { label: 'Nama Pelanggan', value: item.nama.toUpperCase() },
          { label: 'Tarif / Daya', value: item.tarifDaya },
          { label: 'Bln / Thn', value: item.blnTahun },
          { label: 'Stand Meter', value: item.standMeter },
        ].map((row, idx) => (
          <div key={idx} style={{ display: 'grid', gridTemplateColumns: '95px 12px 1fr', alignItems: 'center' }}>
            <span style={{ color: '#475569', fontWeight: 'bold' }}>{row.label}</span>
            <span style={{ textAlign: 'center', color: '#475569', fontWeight: 'bold' }}>:</span>
            <span style={{ fontWeight: 'bold', color: row.blue ? '#1e3a8a' : '#0f172a', wordBreak: 'break-all' }}>
              {row.value}
            </span>
          </div>
        ))}
      </div>

      <div style={{ borderTop: '1px dashed #cbd5e1', margin: '10px 0' }}></div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '11px', fontWeight: 'bold' }}>
        {[
          { label: 'Rp. Tagihan PLN', value: `Rp ${item.rpTagPln.toLocaleString('id-ID')}` },
          { label: 'Biaya Admin', value: `Rp ${item.adminBank.toLocaleString('id-ID')}` },
        ].map((row, idx) => (
          <div key={idx} style={{ display: 'grid', gridTemplateColumns: '95px 12px 1fr', alignItems: 'center' }}>
            <span style={{ color: '#475569', fontWeight: 'bold' }}>{row.label}</span>
            <span style={{ textAlign: 'center', color: '#475569', fontWeight: 'bold' }}>:</span>
            <span style={{ fontWeight: 'bold', color: '#0f172a' }}>{row.value}</span>
          </div>
        ))}
      </div>

      <div style={{ borderTop: '2px solid #0f172a', margin: '8px 0' }}></div>

      {/* TOTAL BAYAR bold */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '95px 12px 1fr',
          alignItems: 'center',
          fontSize: '11px',
          fontWeight: 'bold',
          color: '#020617',
          padding: '6px 6px',
          backgroundColor: '#fef3c7',
          borderRadius: '8px'
        }}
      >
        <span style={{ fontWeight: 'bold' }}>TOTAL BAYAR</span>
        <span style={{ textAlign: 'center', fontWeight: 'bold' }}>:</span>
        <span style={{ fontWeight: 'bold' }}>Rp {item.totalBayar.toLocaleString('id-ID')}</span>
      </div>

      <div style={{ borderTop: '1px dashed #cbd5e1', margin: '10px 0' }}></div>

      <div style={{ textAlign: 'center', fontSize: '10px', fontWeight: 'bold', color: '#475569', lineHeight: '1.4' }}>
        <p style={{ fontWeight: 'bold', color: '#047857', margin: '0 0 2px 0' }}>TRANSAKSI SUKSES & LUNAS</p>
        <p style={{ fontWeight: 'bold', margin: '0 0 2px 0' }}>Terima Kasih Atas Kepercayaan Anda</p>
        <p style={{ fontSize: '9px', fontWeight: 'bold', opacity: 0.85, margin: 0 }}>Simpan struk ini sebagai bukti pembayaran yang sah.</p>

        <div
          style={{
            marginTop: '10px',
            fontFamily: 'monospace',
            letterSpacing: '3px',
            fontSize: '9px',
            fontWeight: 'bold',
            backgroundColor: '#f1f5f9',
            padding: '4px',
            borderRadius: '4px',
            color: '#1e293b'
          }}
        >
          ||| | |||| ||| || |||||| | |||
          <div style={{ fontSize: '8px', fontWeight: 'bold', color: '#64748b', marginTop: '2px' }}>{item.noRef}</div>
        </div>
      </div>
    </div>
  );
};
