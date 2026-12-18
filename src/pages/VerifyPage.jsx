import React, { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import jsQR from 'jsqr';
import {
  QrCode,
  Camera,
  Upload,
  CheckCircle2,
  Clock,
  XCircle,
  MapPin,
  ShieldCheck,
  Smartphone,
  Search,
  StopCircle,
} from 'lucide-react';
import { apiRequest, resolveAssetUrl } from '../utils/api';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../context/ToastContext';
import { GlassCard } from '../components/glass/GlassCard';
import { GlassButton } from '../components/glass/GlassButton';
import { GlassInput } from '../components/glass/GlassInput';
import { GlassIconTile } from '../components/glass/GlassIconTile';
import { GlassSkeleton } from '../components/glass/GlassSkeleton';

export function VerifyPage() {
  const { t } = useLanguage();
  const { showToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const [query, setQuery] = useState(searchParams.get('id') || 'SV-BLR-2026-0001');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  // Camera scanner state
  const [scanning, setScanning] = useState(false);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const rafRef = useRef(null);

  const extractVendorId = (raw) => {
    const text = String(raw || '').trim();
    if (text.includes('id=')) {
      try {
        const u = new URL(text);
        return u.searchParams.get('id') || text;
      } catch {
        const match = text.match(/id=([^&]+)/i);
        return match ? match[1] : text;
      }
    }
    return text;
  };

  const verifyId = async (idToFetch) => {
    const clean = extractVendorId(idToFetch).toUpperCase();
    if (!clean) return;
    setLoading(true);
    setErrorMsg('');
    try {
      const data = await apiRequest(`/verify/${encodeURIComponent(clean)}`);
      setResult(data);
      if ((searchParams.get('id') || '').toUpperCase() !== clean) {
        setSearchParams({ id: clean });
      }
    } catch (err) {
      setResult(null);
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const paramId = searchParams.get('id') || 'SV-BLR-2026-0001';
    setQuery(paramId);
    verifyId(paramId);
  }, [searchParams]);

  useEffect(() => {
    return () => stopCamera();
  }, []);

  const stopCamera = () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((tr) => tr.stop());
      streamRef.current = null;
    }
    setScanning(false);
  };

  const startCamera = async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      showToast('Camera not supported in this browser. Upload a QR image or enter ID.', 'error');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      streamRef.current = stream;
      setScanning(true);

      setTimeout(() => {
        if (!videoRef.current) return;
        videoRef.current.srcObject = stream;
        videoRef.current.play();

        const tick = () => {
          if (!videoRef.current || !canvasRef.current || !streamRef.current) return;
          const v = videoRef.current;
          if (v.readyState === v.HAVE_ENOUGH_DATA) {
            const c = canvasRef.current;
            c.width = v.videoWidth;
            c.height = v.videoHeight;
            const ctx = c.getContext('2d');
            ctx.drawImage(v, 0, 0, c.width, c.height);
            const imgData = ctx.getImageData(0, 0, c.width, c.height);
            const code = jsQR(imgData.data, imgData.width, imgData.height);
            if (code?.data) {
              const extracted = extractVendorId(code.data);
              stopCamera();
              setQuery(extracted);
              showToast(`QR Detected: ${extracted}`, 'success');
              verifyId(extracted);
              return;
            }
          }
          rafRef.current = requestAnimationFrame(tick);
        };
        rafRef.current = requestAnimationFrame(tick);
      }, 150);
    } catch {
      showToast('Camera permission denied. You can upload a QR screenshot or type the ID.', 'error');
      setScanning(false);
    }
  };

  const handleQrFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0);
        const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const code = jsQR(imgData.data, imgData.width, imgData.height);
        if (code?.data) {
          const extracted = extractVendorId(code.data);
          setQuery(extracted);
          showToast(`Decoded QR: ${extracted}`, 'success');
          verifyId(extracted);
        } else {
          showToast('No QR code detected in the uploaded image.', 'error');
        }
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  };

  const v = result?.vendor;
  const statusMap = {
    approved: { icon: CheckCircle2, color: 'text-[#3DDC97]', bg: 'bg-[#3DDC97]/20 border-[#3DDC97]/40', text: 'VERIFIED & ACTIVE' },
    under_review: { icon: Clock, color: 'text-[#FFC145]', bg: 'bg-[#FFC145]/20 border-[#FFC145]/40', text: 'UNDER REVIEW' },
    submitted: { icon: Clock, color: 'text-[#FFC145]', bg: 'bg-[#FFC145]/20 border-[#FFC145]/40', text: 'SUBMITTED' },
    rejected: { icon: XCircle, color: 'text-[#FF5A5F]', bg: 'bg-[#FF5A5F]/20 border-[#FF5A5F]/40', text: 'NOT APPROVED' },
  };
  const statusInfo = v ? statusMap[v.status] || statusMap.submitted : null;

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-12">
      <div className="text-center space-y-2 pt-4">
        <div className="inline-flex items-center gap-2 liquid-glass rounded-full px-4 py-1.5 text-xs font-semibold text-[#FF8A3D]">
          <QrCode className="w-3.5 h-3.5" /> Instant Authenticity Check
        </div>
        <h1 className="font-display font-bold text-3xl sm:text-4xl text-white">{t('verify.title')}</h1>
        <p className="text-sm text-white/65 max-w-2xl mx-auto">{t('verify.subtitle')}</p>
      </div>

      {/* Search + Camera Scan Card */}
      <GlassCard tilt={false} className="p-6 sm:p-7 space-y-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            verifyId(query);
          }}
          className="flex flex-col sm:flex-row gap-3 sm:items-center"
        >
          <div className="flex-1 min-w-0">
            <GlassInput
              id="verify-id-input"
              label={t('verify.inputPlaceholder')}
              icon={Search}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <GlassButton type="submit" variant="primary" size="lg" pulse className="w-full sm:w-auto h-[52px]">
            {t('verify.verifyBtn')}
          </GlassButton>
        </form>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-2">
            {!scanning ? (
              <GlassButton size="sm" variant="glass" onClick={startCamera}>
                <Camera className="w-4 h-4 text-[#FF8A3D]" /> {t('verify.scanCamera')}
              </GlassButton>
            ) : (
              <GlassButton size="sm" variant="danger" onClick={stopCamera}>
                <StopCircle className="w-4 h-4" /> Stop Camera
              </GlassButton>
            )}

            <label className="cursor-pointer">
              <input type="file" accept="image/*" onChange={handleQrFileUpload} className="hidden" />
              <span className="liquid-glass rounded-full px-3.5 py-2 text-xs font-semibold inline-flex items-center gap-1.5 hover:border-[#FF8A3D]/50 transition-colors">
                <Upload className="w-3.5 h-3.5 text-[#FF8A3D]" /> Decode QR Image
              </span>
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 text-xs text-white/60">
            <span>Try sample:</span>
            {['SV-BLR-2026-0001', 'SV-BLR-2026-0002', 'SV-BLR-2026-0006', 'SV-BLR-2026-0017'].map((sample) => (
              <button
                key={sample}
                type="button"
                onClick={() => {
                  setQuery(sample);
                  verifyId(sample);
                }}
                className="px-2.5 py-1 rounded-full bg-white/10 hover:bg-[#FF6A1A]/30 text-white/85 transition-colors font-mono text-[11px]"
              >
                {sample}
              </button>
            ))}
          </div>
        </div>

        {scanning && (
          <div className="relative rounded-2xl overflow-hidden border border-[#FF8A3D]/50 bg-black max-w-md mx-auto">
            <video ref={videoRef} className="w-full aspect-video object-cover" playsInline muted />
            <canvas ref={canvasRef} className="hidden" />
            <div className="pointer-events-none absolute inset-6 border-2 border-[#FF8A3D]/70 rounded-xl">
              <div className="absolute left-0 right-0 h-0.5 bg-[#FF6A1A] shadow-[0_0_12px_#FF6A1A] animate-scan-beam" />
            </div>
          </div>
        )}
      </GlassCard>

      {/* Result */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <GlassSkeleton className="h-64 md:col-span-2 rounded-[28px]" />
          <GlassSkeleton className="h-64 rounded-[28px]" />
        </div>
      ) : errorMsg ? (
        <GlassCard className="p-8 text-center space-y-3">
          <XCircle className="w-12 h-12 text-[#FF5A5F] mx-auto" />
          <h2 className="font-display font-bold text-xl text-white">Verification Failed</h2>
          <p className="text-sm text-white/65">{errorMsg}</p>
        </GlassCard>
      ) : v ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <GlassCard className="lg:col-span-2 p-6 sm:p-7 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <GlassIconTile icon={ShieldCheck} active size="md" />
                <div>
                  <p className="text-xs font-mono font-bold text-[#FF8A3D]">{v.vendor_uid}</p>
                  <p className="text-xs text-white/60">
                    Certificate: <strong className="text-white">{v.certificate_no || 'Pending Issuance'}</strong>
                  </p>
                </div>
              </div>
              {statusInfo && (
                <span className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border text-xs font-bold ${statusInfo.bg} ${statusInfo.color}`}>
                  <statusInfo.icon className="w-4 h-4" />
                  {statusInfo.text}
                </span>
              )}
            </div>

            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5 py-4 border-y border-white/10">
              <img
                src={resolveAssetUrl(v.photo_url)}
                alt={v.full_name}
                className="w-24 h-24 rounded-3xl object-cover border border-white/25 bg-white/5 shrink-0"
              />
              <div className="space-y-1.5">
                <h2 className="font-display font-bold text-2xl text-white">{v.full_name}</h2>
                <p className="text-sm text-white/80">
                  {v.goods_category} • <span className="capitalize">{v.vending_type} Vendor</span>
                </p>
                <p className="text-xs text-white/60">{v.goods_description}</p>
                <p className="text-xs text-[#FF8A3D] flex items-center gap-1 pt-1">
                  <MapPin className="w-3.5 h-3.5" /> {v.area} — {v.vending_location}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { label: 'Experience', val: `${v.years_of_vending} Years` },
                { label: 'Zone Status', val: (v.zone_type || 'vending').replace('_', ' ').toUpperCase() },
                { label: 'Valid From', val: v.valid_from ? new Date(v.valid_from).toLocaleDateString('en-IN') : 'Pending' },
                { label: 'Valid Until', val: v.valid_until ? new Date(v.valid_until).toLocaleDateString('en-IN') : 'Pending' },
              ].map((cell) => (
                <div key={cell.label} className="rounded-2xl bg-white/[0.04] border border-white/10 p-3">
                  <p className="text-[10px] uppercase tracking-wider text-white/50">{cell.label}</p>
                  <p className="text-xs font-bold text-white mt-1">{cell.val}</p>
                </div>
              ))}
            </div>
          </GlassCard>

          {/* Digital Payment UPI QR Card */}
          <GlassCard className="p-6 flex flex-col items-center justify-between text-center space-y-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#3DDC97]/15 border border-[#3DDC97]/35 text-[#3DDC97] text-[11px] font-bold">
                <Smartphone className="w-3.5 h-3.5" /> {t('verify.upiPayTitle')}
              </div>
              <p className="text-xs text-white/65 pt-1">
                Support cashless commerce under Main Bhi Digital
              </p>
            </div>

            {result.upiQrDataUrl ? (
              <>
                <div className="bg-white p-3 rounded-3xl shadow-xl">
                  <img src={result.upiQrDataUrl} alt={`UPI QR for ${v.full_name}`} className="w-44 h-44" />
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-mono text-[#3DDC97] font-semibold">{v.upi_id}</p>
                  <a
                    href={result.upiDeepLink}
                    className="inline-block text-xs text-[#FF8A3D] hover:underline font-semibold"
                  >
                    Open in UPI App →
                  </a>
                </div>
              </>
            ) : (
              <div className="py-10 text-xs text-white/55">
                UPI QR is enabled once the vendor’s Certificate of Vending is approved and a UPI ID is linked.
              </div>
            )}
          </GlassCard>
        </div>
      ) : null}
    </div>
  );
}
