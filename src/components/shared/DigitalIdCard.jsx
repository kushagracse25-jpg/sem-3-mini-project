import React, { useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { RotateCw, Download, ShieldCheck, MapPin, QrCode, FileText } from 'lucide-react';
import { resolveAssetUrl } from '../../utils/api';
import { downloadIdCardPdf, downloadIdCardPng } from '../../utils/pdfExport';
import { GlassButton } from '../glass/GlassButton';

export function DigitalIdCard({ vendor, qrDataUrl, showDownloads = true }) {
  const [flipped, setFlipped] = useState(false);
  const [holo, setHolo] = useState({ x: 50, y: 50, active: false });
  const cardRef = useRef(null);
  const prefersReduced = useReducedMotion();

  if (!vendor) return null;

  const statusStyles = {
    approved: { bg: 'bg-[#3DDC97]/20 text-[#3DDC97] border-[#3DDC97]/40', label: 'VERIFIED COV' },
    under_review: { bg: 'bg-[#FFC145]/20 text-[#FFC145] border-[#FFC145]/40', label: 'UNDER REVIEW' },
    submitted: { bg: 'bg-[#FFC145]/20 text-[#FFC145] border-[#FFC145]/40', label: 'SUBMITTED' },
    rejected: { bg: 'bg-[#FF5A5F]/20 text-[#FF5A5F] border-[#FF5A5F]/40', label: 'ACTION NEEDED' },
  };
  const badge = statusStyles[vendor.status] || statusStyles.submitted;

  const handleMove = (e) => {
    if (prefersReduced || !cardRef.current) return;
    const r = cardRef.current.getBoundingClientRect();
    setHolo({
      x: ((e.clientX - r.left) / r.width) * 100,
      y: ((e.clientY - r.top) / r.height) * 100,
      active: true,
    });
  };

  return (
    <div className="w-full">
      {/* Strict credit-card aspect wrapper (1.586 / 1), max-width 420px, centered */}
      <div
        ref={cardRef}
        onPointerMove={handleMove}
        onPointerLeave={() => setHolo((h) => ({ ...h, active: false }))}
        onClick={() => setFlipped((f) => !f)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setFlipped((f) => !f);
          }
        }}
        role="button"
        tabIndex={0}
        aria-label="Digital Vendor ID Card. Click to flip between front details and back QR code."
        className="w-full max-w-[420px] aspect-[1.586/1] mx-auto relative perspective-1200 cursor-pointer select-none"
      >
        <motion.div
          animate={{ rotateY: flipped ? 180 : 0 }}
          transition={
            prefersReduced
              ? { duration: 0.01 }
              : { type: 'spring', stiffness: 220, damping: 22 }
          }
          className="relative w-full h-full preserve-3d"
        >
          {/* FRONT FACE */}
          <div
            style={{ position: 'absolute', inset: 0 }}
            className="backface-hidden rounded-[26px] overflow-hidden liquid-glass-dark border border-white/25 p-4 sm:p-5 flex flex-col justify-between shadow-[0_24px_60px_rgba(0,0,0,0.65)]"
          >
            {/* Holographic cursor sheen */}
            <div
              className="pointer-events-none absolute inset-0 transition-opacity duration-300"
              style={{
                opacity: holo.active ? 0.9 : 0.35,
                background: `radial-gradient(320px circle at ${holo.x}% ${holo.y}%, rgba(255,106,26,0.28), rgba(255,138,61,0.08) 40%, transparent 72%)`,
              }}
            />

            <div className="relative z-10 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#FF6A1A] to-[#E84A00] flex items-center justify-center shadow-[0_0_16px_rgba(255,106,26,0.5)] shrink-0">
                  <ShieldCheck className="w-4 h-4 text-white" strokeWidth={1.75} />
                </span>
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-[#FF8A3D] truncate">
                    Digital Vendor ID
                  </p>
                  <p className="text-[10px] text-white/60 truncate">Town Vending Committee</p>
                </div>
              </div>
              <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold border shrink-0 whitespace-nowrap ${badge.bg}`}>
                {badge.label}
              </span>
            </div>

            <div className="relative z-10 flex items-center gap-3.5 my-1">
              <img
                src={resolveAssetUrl(vendor.photo_url)}
                alt={vendor.full_name}
                className="w-16 h-16 sm:w-[74px] sm:h-[74px] rounded-2xl object-cover border border-white/25 bg-white/5 shrink-0"
              />
              <div className="min-w-0 flex-1 space-y-0.5">
                <h3
                  className="font-display font-bold text-white truncate"
                  style={{ fontSize: 'clamp(0.95rem, 2.8vw, 1.15rem)' }}
                >
                  {vendor.full_name}
                </h3>
                <p
                  className="font-mono font-bold text-[#FF8A3D] truncate"
                  style={{ fontSize: 'clamp(0.7rem, 2vw, 0.8rem)' }}
                >
                  {vendor.vendor_uid}
                </p>
                <p
                  className="text-white/75 truncate"
                  style={{ fontSize: 'clamp(0.68rem, 1.9vw, 0.78rem)' }}
                >
                  {vendor.goods_category} • <span className="capitalize">{vendor.vending_type}</span>
                </p>
                <p
                  className="text-white/60 flex items-center gap-1 truncate"
                  style={{ fontSize: 'clamp(0.62rem, 1.7vw, 0.72rem)' }}
                >
                  <MapPin className="w-3 h-3 text-[#FF8A3D] shrink-0" strokeWidth={1.75} />
                  <span className="truncate">
                    {vendor.area} — {vendor.vending_location}
                  </span>
                </p>
              </div>
            </div>

            <div className="relative z-10 flex items-center justify-between gap-2 pt-2 border-t border-white/10 text-[11px] text-white/65">
              <span className="truncate">
                COV: <strong className="text-white">{vendor.certificate_no || 'Pending'}</strong>
              </span>
              <span className="inline-flex items-center gap-1 text-[#FF8A3D] font-semibold shrink-0 whitespace-nowrap">
                <RotateCw className="w-3 h-3" strokeWidth={1.75} /> Flip for QR
              </span>
            </div>
          </div>

          {/* BACK FACE (QR CODE) */}
          <div
            style={{ position: 'absolute', inset: 0, transform: 'rotateY(180deg)' }}
            className="backface-hidden rounded-[26px] overflow-hidden liquid-glass-dark border border-[#FF8A3D]/40 p-4 sm:p-5 flex items-center justify-between gap-3 sm:gap-4 shadow-[0_24px_60px_rgba(255,106,26,0.25)]"
          >
            {/* Left Info Column: each item on its own line with 6-8px spacing */}
            <div className="flex-1 min-w-0 flex flex-col justify-center gap-1.5 sm:gap-2">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#FF6A1A]/20 border border-[#FF6A1A]/40 text-[#FF8A3D] text-[9px] sm:text-[10px] font-bold w-fit max-w-full truncate">
                <QrCode className="w-3 h-3 shrink-0" strokeWidth={1.75} />
                <span className="truncate">PUBLIC VERIFICATION QR</span>
              </div>

              <p
                className="font-display font-bold text-white truncate leading-tight"
                style={{ fontSize: 'clamp(0.875rem, 2.6vw, 1.05rem)' }}
              >
                {vendor.full_name}
              </p>

              <p
                className="font-mono font-semibold text-[#FF8A3D] truncate leading-tight"
                style={{ fontSize: 'clamp(0.7rem, 2vw, 0.8rem)' }}
              >
                {vendor.vendor_uid}
              </p>

              <p
                className="text-white/70 truncate leading-tight"
                style={{ fontSize: 'clamp(0.65rem, 1.8vw, 0.75rem)' }}
              >
                Valid Until:{' '}
                <span className="text-white font-semibold">
                  {vendor.valid_until
                    ? new Date(vendor.valid_until).toLocaleDateString('en-IN')
                    : 'Awaiting Approval'}
                </span>
              </p>

              {vendor.upi_id && (
                <p
                  className="text-[#3DDC97] font-mono truncate leading-tight"
                  style={{ fontSize: 'clamp(0.65rem, 1.8vw, 0.75rem)' }}
                >
                  UPI: {vendor.upi_id}
                </p>
              )}

              <p
                className="text-white/55 flex items-center gap-1 pt-0.5 leading-tight"
                style={{ fontSize: 'clamp(0.625rem, 1.6vw, 0.7rem)' }}
              >
                <RotateCw className="w-3 h-3 shrink-0" strokeWidth={1.75} />
                <span>Tap card to flip back</span>
              </p>
            </div>

            {/* Right QR Tile (~40% width, 12px padding, scan line strictly clipped inside) */}
            <div className="w-[40%] max-w-[144px] shrink-0 bg-white p-3 rounded-2xl shadow-lg relative overflow-hidden aspect-square flex items-center justify-center">
              {qrDataUrl ? (
                <img
                  src={qrDataUrl}
                  alt={`QR for ${vendor.vendor_uid}`}
                  className="w-full h-full object-contain block"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-black/60 text-xs">
                  QR Ready
                </div>
              )}
              {!prefersReduced && (
                <span className="pointer-events-none absolute left-3 right-3 h-[2px] bg-[#FF6A1A] shadow-[0_0_8px_#FF6A1A] animate-scan-beam" />
              )}
            </div>
          </div>
        </motion.div>
      </div>

      {/* Download Buttons in normal document flow below the card */}
      {showDownloads && (
        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          <GlassButton
            size="sm"
            variant="glass"
            onClick={() => downloadIdCardPng(vendor, qrDataUrl)}
          >
            <Download className="w-3.5 h-3.5 text-[#FF8A3D]" strokeWidth={1.75} /> Download PNG
          </GlassButton>
          <GlassButton
            size="sm"
            variant="glass"
            onClick={() => downloadIdCardPdf(vendor, qrDataUrl)}
          >
            <FileText className="w-3.5 h-3.5 text-[#FF8A3D]" strokeWidth={1.75} /> Download ID PDF
          </GlassButton>
        </div>
      )}
    </div>
  );
}
