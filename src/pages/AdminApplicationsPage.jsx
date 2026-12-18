import React, { useEffect, useState } from 'react';
import { FileCheck2, CheckCircle2, XCircle, Clock, MapPin } from 'lucide-react';
import { apiRequest, resolveAssetUrl } from '../utils/api';
import { useToast } from '../context/ToastContext';
import { GlassCard } from '../components/glass/GlassCard';
import { GlassButton } from '../components/glass/GlassButton';
import { GlassIconTile } from '../components/glass/GlassIconTile';
import { GlassInput } from '../components/glass/GlassInput';
import { GlassSkeleton } from '../components/glass/GlassSkeleton';

export function AdminApplicationsPage() {
  const { showToast } = useToast();
  const [statusFilter, setStatusFilter] = useState('submitted');
  const [vendors, setVendors] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const [remarks, setRemarks] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');
  const [acting, setActing] = useState(false);

  const loadQueue = async (status = statusFilter) => {
    setLoading(true);
    try {
      const res = await apiRequest(`/vendors?status=${status}&limit=50`);
      const list = res.items || [];
      setVendors(list);
      setSelected(list[0] || null);
      setRemarks('');
      setRejectionReason('');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadQueue(statusFilter);
  }, [statusFilter]);

  const updateStatus = async (nextStatus) => {
    if (!selected) return;
    if (nextStatus === 'rejected' && !rejectionReason.trim()) {
      showToast('Please enter a rejection reason before rejecting.', 'error');
      return;
    }
    setActing(true);
    try {
      await apiRequest(`/vendors/${selected.id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({
          status: nextStatus,
          admin_remarks: remarks,
          rejection_reason: rejectionReason,
        }),
      });
      showToast(`Application ${selected.vendor_uid} marked as ${nextStatus.replace('_', ' ')}!`, 'success');
      loadQueue(statusFilter);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setActing(false);
    }
  };

  return (
    <div className="space-y-6 pb-14 pt-2">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-[#FF8A3D]">Document Verification</p>
          <h1 className="font-display font-bold text-3xl text-white">Application Review Queue</h1>
        </div>

        <div className="liquid-glass rounded-full p-1 inline-flex flex-wrap gap-1">
          {[
            { id: 'submitted', label: 'Submitted' },
            { id: 'under_review', label: 'Under Review' },
            { id: 'approved', label: 'Approved' },
            { id: 'rejected', label: 'Rejected' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                statusFilter === tab.id
                  ? 'bg-[#FF6A1A] text-white shadow-[0_0_14px_rgba(255,106,26,0.5)]'
                  : 'text-white/70 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <GlassSkeleton className="lg:col-span-4 h-96 rounded-[28px]" />
          <GlassSkeleton className="lg:col-span-8 h-96 rounded-[28px]" />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Queue List */}
          <div className="lg:col-span-4 space-y-2.5 max-h-[650px] overflow-y-auto pr-1">
            {vendors.length === 0 ? (
              <GlassCard className="p-8 text-center text-sm text-white/60">
                No applications in "{statusFilter.replace('_', ' ')}" queue.
              </GlassCard>
            ) : (
              vendors.map((v) => {
                const active = selected?.id === v.id;
                return (
                  <GlassCard
                    key={v.id}
                    tilt={false}
                    onClick={() => setSelected(v)}
                    className={`p-4 cursor-pointer transition-all ${
                      active ? 'border-[#FF8A3D] shadow-[0_0_24px_rgba(255,106,26,0.3)]' : ''
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={resolveAssetUrl(v.photo_url)}
                        alt={v.full_name}
                        className="w-12 h-12 rounded-2xl object-cover border border-white/20"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold text-sm text-white truncate">{v.full_name}</p>
                        <p className="text-[11px] font-mono text-[#FF8A3D]">{v.vendor_uid}</p>
                        <p className="text-[11px] text-white/60 truncate">
                          {v.area} • {v.goods_category}
                        </p>
                      </div>
                    </div>
                  </GlassCard>
                );
              })
            )}
          </div>

          {/* Right Side-by-Side Document Viewer & Action Panel */}
          <div className="lg:col-span-8">
            {selected ? (
              <GlassCard tilt={false} className="p-6 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
                  <div className="flex items-center gap-3">
                    <GlassIconTile icon={FileCheck2} active size="md" />
                    <div>
                      <h2 className="font-display font-bold text-xl text-white">{selected.full_name}</h2>
                      <p className="text-xs font-mono text-[#FF8A3D]">
                        {selected.vendor_uid} • Phone: {selected.phone}
                      </p>
                    </div>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-white/10 border border-white/20 text-xs font-bold uppercase text-white">
                    {selected.status.replace('_', ' ')}
                  </span>
                </div>

                {/* Side-by-Side Photo & ID Proof */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="rounded-2xl bg-white/[0.04] border border-white/15 p-3.5 space-y-2">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-white/60">
                      Applicant Photograph
                    </p>
                    <div className="h-48 rounded-xl overflow-hidden bg-black/40 flex items-center justify-center">
                      <img
                        src={resolveAssetUrl(selected.photo_url)}
                        alt={selected.full_name}
                        className="max-h-full object-contain"
                      />
                    </div>
                  </div>

                  <div className="rounded-2xl bg-white/[0.04] border border-white/15 p-3.5 space-y-2">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-white/60">
                      {selected.id_proof_type} (•••• {selected.aadhaar_last4})
                    </p>
                    <div className="h-48 rounded-xl overflow-hidden bg-black/40 flex items-center justify-center">
                      <img
                        src={resolveAssetUrl(selected.id_proof_url)}
                        alt="Identity Proof"
                        className="max-h-full object-contain"
                      />
                    </div>
                  </div>
                </div>

                {/* Metadata Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                  {[
                    ['Vending Type', selected.vending_type.toUpperCase()],
                    ['Goods Category', selected.goods_category],
                    ['Experience', `${selected.years_of_vending} Years`],
                    ['Ward / Area', selected.area],
                    ['Spot / Landmark', selected.vending_location],
                    ['UPI ID', selected.upi_id || '—'],
                  ].map(([k, val]) => (
                    <div key={k} className="rounded-2xl bg-white/[0.04] border border-white/10 p-3">
                      <p className="text-[10px] uppercase text-white/50">{k}</p>
                      <p className="font-semibold text-white mt-0.5">{val}</p>
                    </div>
                  ))}
                </div>

                <div className="text-xs text-white/75 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#FF8A3D]" />
                  Assigned Zone: <strong>{selected.zone_name || selected.area}</strong> ({selected.zone_type || 'vending'})
                </div>

                {/* Officer Decision Controls */}
                <div className="space-y-3 pt-4 border-t border-white/10">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <GlassInput
                      id="officer-remarks"
                      label="Officer Remarks (Optional)"
                      value={remarks}
                      onChange={(e) => setRemarks(e.target.value)}
                    />
                    <GlassInput
                      id="reject-reason"
                      label="Rejection Reason (Required if rejecting)"
                      value={rejectionReason}
                      onChange={(e) => setRejectionReason(e.target.value)}
                    />
                  </div>

                  <div className="flex flex-wrap gap-3 pt-1">
                    <GlassButton
                      variant="success"
                      disabled={acting}
                      onClick={() => updateStatus('approved')}
                    >
                      <CheckCircle2 className="w-4 h-4" /> Approve & Issue COV
                    </GlassButton>
                    <GlassButton
                      variant="glass"
                      disabled={acting}
                      onClick={() => updateStatus('under_review')}
                    >
                      <Clock className="w-4 h-4 text-[#FFC145]" /> Mark Under Review
                    </GlassButton>
                    <GlassButton
                      variant="danger"
                      disabled={acting}
                      onClick={() => updateStatus('rejected')}
                    >
                      <XCircle className="w-4 h-4" /> Reject Application
                    </GlassButton>
                  </div>
                </div>
              </GlassCard>
            ) : (
              <GlassCard className="p-12 text-center text-white/60">
                Select an application from the queue to inspect documents and take action.
              </GlassCard>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
