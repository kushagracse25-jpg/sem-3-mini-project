import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FileCheck2,
  Bell,
  Download,
  UserPlus,
  MessageSquareWarning,
  Landmark,
  CheckCheck,
  Edit3,
} from 'lucide-react';
import { apiRequest } from '../utils/api';
import { downloadCertificatePdf } from '../utils/pdfExport';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../context/ToastContext';
import { GlassCard } from '../components/glass/GlassCard';
import { GlassButton } from '../components/glass/GlassButton';
import { GlassIconTile } from '../components/glass/GlassIconTile';
import { GlassSkeleton } from '../components/glass/GlassSkeleton';
import { DigitalIdCard } from '../components/shared/DigitalIdCard';
import { StatusTimeline } from '../components/shared/StatusTimeline';

export function VendorDashboardPage() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const { showToast } = useToast();

  const [loading, setLoading] = useState(true);
  const [vendorData, setVendorData] = useState(null);
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [notifications, setNotifications] = useState([]);

  const loadDashboard = async () => {
    setLoading(true);
    try {
      const [vRes, nRes] = await Promise.all([
        apiRequest('/vendors/me'),
        apiRequest('/notifications'),
      ]);
      setVendorData(vRes.vendor);
      setQrDataUrl(vRes.qrDataUrl || '');
      setNotifications(nRes.items || []);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const markAllRead = async () => {
    await apiRequest('/notifications/read-all', { method: 'PATCH' });
    setNotifications((prev) => prev.map((n) => ({ ...n, is_read: 1 })));
    showToast('All notifications marked as read.', 'info');
  };

  if (loading) {
    return (
      <div className="space-y-6 py-4">
        <GlassSkeleton className="h-44 rounded-[28px]" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <GlassSkeleton className="h-72 rounded-[28px]" />
          <GlassSkeleton className="h-72 rounded-[28px]" />
        </div>
      </div>
    );
  }

  if (!vendorData) {
    return (
      <div className="max-w-2xl mx-auto py-12">
        <GlassCard className="p-8 text-center space-y-5">
          <GlassIconTile icon={UserPlus} active size="lg" className="mx-auto" />
          <h1 className="font-display font-bold text-2xl text-white">Complete Your Vendor Registration</h1>
          <p className="text-sm text-white/70">
            Welcome, {user?.full_name}! Submit your 4-step digital registration to receive your QR Vendor ID and Certificate of Vending.
          </p>
          <Link to="/register">
            <GlassButton variant="primary" size="lg" pulse>
              Start 4-Step Registration
            </GlassButton>
          </Link>
        </GlassCard>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-14 pt-2">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-[#FF8A3D]">Vendor Portal</p>
          <h1 className="font-display font-bold text-3xl text-white">
            Welcome, {vendorData.full_name}
          </h1>
          <p className="text-xs text-white/60 font-mono mt-0.5">
            ID: {vendorData.vendor_uid} • {vendorData.area}
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          {vendorData.status === 'rejected' && (
            <Link to="/register">
              <GlassButton variant="primary" size="sm">
                <Edit3 className="w-4 h-4" /> Edit & Resubmit
              </GlassButton>
            </Link>
          )}
          <Link to="/vendor/complaints">
            <GlassButton variant="glass" size="sm">
              <MessageSquareWarning className="w-4 h-4 text-[#FF8A3D]" /> Grievances
            </GlassButton>
          </Link>
          <Link to="/vendor/schemes">
            <GlassButton variant="glass" size="sm">
              <Landmark className="w-4 h-4 text-[#3DDC97]" /> Schemes
            </GlassButton>
          </Link>
        </div>
      </div>

      {/* Application Status Tracker */}
      <GlassCard tilt={false} className="p-6 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
          <h2 className="font-display font-bold text-lg text-white flex items-center gap-3">
            <GlassIconTile icon={FileCheck2} size="md" active />
            {t('vendor.statusTracker')}
          </h2>
          <span className="text-xs font-mono text-white/65">
            Updated {new Date(vendorData.updated_at).toLocaleDateString('en-IN')}
          </span>
        </div>
        <StatusTimeline
          status={vendorData.status}
          rejectionReason={vendorData.rejection_reason}
          adminRemarks={vendorData.admin_remarks}
          submittedAt={vendorData.submitted_at}
          reviewedAt={vendorData.reviewed_at}
        />
      </GlassCard>

      {/* Digital ID Card + Certificate & Notifications */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <GlassCard tilt={false} className="lg:col-span-6 p-6 sm:p-7">
          {/* Title + Hint: same row on desktop, wraps below on mobile */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5 mb-5">
            <h2 className="font-display font-bold text-lg text-white">{t('vendor.idCardTitle')}</h2>
            <span className="text-xs text-[#FF8A3D]">{t('vendor.flipHint')}</span>
          </div>

          <DigitalIdCard vendor={vendorData} qrDataUrl={qrDataUrl} />

          {/* Divider (margin 24px 0) */}
          <div className="my-6 border-t border-white/10" />

          {/* Certificate of Vending Row in normal document flow */}
          {vendorData.status === 'approved' ? (
            <div className="rounded-2xl bg-[#3DDC97]/12 border border-[#3DDC97]/35 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="text-sm font-bold text-[#3DDC97]">Certificate of Vending Ready</p>
                <p className="text-xs text-white/75 mt-0.5">
                  Cert No: <span className="font-mono">{vendorData.certificate_no}</span>
                </p>
              </div>
              <GlassButton
                variant="success"
                size="sm"
                className="shrink-0 w-full sm:w-auto"
                onClick={() => downloadCertificatePdf(vendorData, qrDataUrl)}
              >
                <Download className="w-4 h-4 shrink-0" /> {t('vendor.downloadCov')}
              </GlassButton>
            </div>
          ) : (
            <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-4 text-xs text-white/65">
              Official <strong>Certificate of Vending (PDF)</strong> unlocks immediately once the TVC Officer approves your application.
            </div>
          )}
        </GlassCard>

        {/* Notification Center */}
        <GlassCard tilt={false} className="lg:col-span-6 p-6 sm:p-7">
          <div className="flex items-center justify-between gap-3 mb-5">
            <h2 className="font-display font-bold text-lg text-white flex items-center gap-3 min-w-0">
              <GlassIconTile icon={Bell} size="md" motionType="bell" active />
              <span className="truncate">{t('vendor.notifications')}</span>
            </h2>
            <button
              type="button"
              onClick={markAllRead}
              className="text-xs font-semibold text-[#FF8A3D] hover:underline inline-flex items-center gap-1 shrink-0 whitespace-nowrap"
            >
              <CheckCheck className="w-3.5 h-3.5" /> {t('vendor.markAllRead')}
            </button>
          </div>

          <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
            {notifications.length === 0 ? (
              <p className="text-sm text-white/55 text-center py-12">No notifications yet.</p>
            ) : (
              notifications.map((n) => (
                <div
                  key={n.id}
                  className={`p-4 rounded-2xl border transition-all ${
                    n.is_read
                      ? 'bg-white/[0.03] border-white/10 text-white/70'
                      : 'bg-[#FF6A1A]/14 border-[#FF6A1A]/40 text-white'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold">{n.title}</p>
                    <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/10 text-white/75">
                      {n.type}
                    </span>
                  </div>
                  <p className="text-xs text-white/75 mt-1 leading-relaxed">{n.message}</p>
                  <p className="text-[10px] text-white/45 mt-2">
                    {new Date(n.created_at).toLocaleString('en-IN')}
                  </p>
                </div>
              ))
            )}
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
