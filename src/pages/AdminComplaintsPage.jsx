import React, { useEffect, useState } from 'react';
import { MessageSquareWarning, CheckCircle2, Search } from 'lucide-react';
import { apiRequest } from '../utils/api';
import { useToast } from '../context/ToastContext';
import { GlassCard } from '../components/glass/GlassCard';
import { GlassButton } from '../components/glass/GlassButton';
import { GlassInput } from '../components/glass/GlassInput';
import { GlassIconTile } from '../components/glass/GlassIconTile';
import { GlassSkeleton } from '../components/glass/GlassSkeleton';

export function AdminComplaintsPage() {
  const { showToast } = useToast();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [q, setQ] = useState('');
  const [editing, setEditing] = useState(null);
  const [notes, setNotes] = useState('');
  const [assignedTo, setAssignedTo] = useState('');
  const [nextStatus, setNextStatus] = useState('in_progress');

  const fetchAll = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ status: statusFilter, q });
      const res = await apiRequest(`/complaints?${params.toString()}`);
      setItems(res.items || []);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, [statusFilter, q]);

  const openEditor = (item) => {
    setEditing(item);
    setNotes(item.officer_notes || '');
    setAssignedTo(item.assigned_to || 'Vikram Shetty (Ward Inspector)');
    setNextStatus(item.status);
  };

  const saveUpdate = async (e) => {
    e.preventDefault();
    if (!editing) return;
    try {
      await apiRequest(`/complaints/${editing.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          status: nextStatus,
          assigned_to: assignedTo,
          officer_notes: notes,
        }),
      });
      showToast(`Ticket ${editing.ticket_no} updated & vendor notified!`, 'success');
      setEditing(null);
      fetchAll();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div className="space-y-6 pb-14 pt-2">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <GlassIconTile icon={MessageSquareWarning} active size="md" />
          <div>
            <h1 className="font-display font-bold text-3xl text-white">Complaint Management</h1>
            <p className="text-xs text-white/60">Assign inspectors, log resolution notes, and update vendors</p>
          </div>
        </div>
      </div>

      <GlassCard tilt={false} className="p-5 sm:p-6 relative z-20 grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
        <GlassInput
          id="cmp-adm-q"
          label="Search ticket, vendor name, or subject"
          icon={Search}
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <GlassInput
          id="cmp-adm-status"
          label="Filter by Status"
          as="select"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="">All Statuses</option>
          <option value="open">Open</option>
          <option value="in_progress">In Progress</option>
          <option value="resolved">Resolved</option>
          <option value="closed">Closed</option>
        </GlassInput>
      </GlassCard>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-3">
          {loading ? (
            <GlassSkeleton className="h-64 rounded-[28px]" />
          ) : (
            items.map((c) => (
              <GlassCard
                key={c.id}
                tilt={false}
                onClick={() => openEditor(c)}
                className={`p-5 cursor-pointer transition-all ${
                  editing?.id === c.id ? 'border-[#FF8A3D] shadow-[0_0_24px_rgba(255,106,26,0.28)]' : ''
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-[#FF8A3D]">{c.ticket_no}</span>
                    <span className="px-2 py-0.5 rounded-full bg-white/10 text-[10px] uppercase font-semibold">
                      {c.category.replace('_', ' ')}
                    </span>
                    <span className="text-[11px] text-white/60">• {c.vendor_name} ({c.vendor_area})</span>
                  </div>
                  <span className="text-[11px] font-bold uppercase text-[#FFC145]">
                    {c.status.replace('_', ' ')}
                  </span>
                </div>
                <h3 className="font-semibold text-sm text-white">{c.subject}</h3>
                <p className="text-xs text-white/65 mt-1 line-clamp-2">{c.description}</p>
              </GlassCard>
            ))
          )}
        </div>

        <div className="lg:col-span-5 relative z-20">
          {editing ? (
            <GlassCard tilt={false} className="p-7 space-y-4 sticky top-24">
              <h2 className="font-display font-bold text-lg text-white">
                Manage {editing.ticket_no}
              </h2>
              <p className="text-xs text-white/70">{editing.description}</p>
              <form onSubmit={saveUpdate} className="space-y-4">
                <GlassInput
                  id="adm-cmp-status"
                  label="Resolution Status"
                  as="select"
                  value={nextStatus}
                  onChange={(e) => setNextStatus(e.target.value)}
                >
                  <option value="open">Open</option>
                  <option value="in_progress">In Progress</option>
                  <option value="resolved">Resolved</option>
                  <option value="closed">Closed</option>
                </GlassInput>

                <GlassInput
                  id="adm-cmp-assign"
                  label="Assign To Officer / Team"
                  value={assignedTo}
                  onChange={(e) => setAssignedTo(e.target.value)}
                />

                <GlassInput
                  id="adm-cmp-notes"
                  label="Officer Action Notes"
                  as="textarea"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />

                <GlassButton type="submit" variant="primary" size="md" pulse className="w-full">
                  <CheckCircle2 className="w-4 h-4" /> Save & Notify Vendor
                </GlassButton>
              </form>
            </GlassCard>
          ) : (
            <GlassCard className="p-10 text-center text-sm text-white/60">
              Click any complaint ticket on the left to assign an officer, add notes, or mark resolved.
            </GlassCard>
          )}
        </div>
      </div>
    </div>
  );
}
