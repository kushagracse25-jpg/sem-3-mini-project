import React, { useEffect, useState } from 'react';
import { MessageSquareWarning, Send, MapPin, ShieldAlert, CheckCircle2, Clock } from 'lucide-react';
import { apiRequest } from '../utils/api';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../context/ToastContext';
import { GlassCard } from '../components/glass/GlassCard';
import { GlassButton } from '../components/glass/GlassButton';
import { GlassInput } from '../components/glass/GlassInput';
import { GlassIconTile } from '../components/glass/GlassIconTile';
import { GlassSkeleton } from '../components/glass/GlassSkeleton';

export function VendorComplaintsPage() {
  const { t } = useLanguage();
  const { showToast } = useToast();

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [tickets, setTickets] = useState([]);
  const [form, setForm] = useState({
    category: 'harassment',
    priority: 'high',
    subject: '',
    location: '',
    description: '',
  });

  const loadComplaints = () => {
    apiRequest('/complaints/my')
      .then((res) => setTickets(res.items || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadComplaints();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.subject.trim() || !form.description.trim()) {
      showToast('Please enter both subject and grievance details.', 'error');
      return;
    }
    setSubmitting(true);
    try {
      const res = await apiRequest('/complaints', {
        method: 'POST',
        body: JSON.stringify(form),
      });
      setTickets((prev) => [res.complaint, ...prev]);
      setForm({ category: 'harassment', priority: 'high', subject: '', location: '', description: '' });
      showToast(`Grievance ${res.complaint.ticket_no} logged successfully!`, 'success');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const statusPill = {
    open: 'bg-[#FFC145]/20 text-[#FFC145] border-[#FFC145]/40',
    in_progress: 'bg-[#FF6A1A]/20 text-[#FF8A3D] border-[#FF8A3D]/40',
    resolved: 'bg-[#3DDC97]/20 text-[#3DDC97] border-[#3DDC97]/40',
    closed: 'bg-white/10 text-white/70 border-white/20',
  };

  return (
    <div className="space-y-6 pb-14 pt-2">
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-[#FF8A3D]">Protection under Sec 3(3)</p>
        <h1 className="font-display font-bold text-3xl text-white">{t('complaints.title')}</h1>
        <p className="text-sm text-white/65">{t('complaints.subtitle')}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Raise Grievance Form */}
        <GlassCard tilt={false} className="lg:col-span-5 p-7 sm:p-8 relative z-20 h-fit">
          <div className="flex items-center gap-3 mb-6">
            <GlassIconTile icon={ShieldAlert} size="md" active />
            <h2 className="font-display font-bold text-lg text-white">
              {t('complaints.raiseNew')}
            </h2>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
              <GlassInput
                id="cmp-cat"
                label="Issue Type"
                as="select"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                <option value="harassment">Harassment</option>
                <option value="eviction_threat">Eviction Threat</option>
                <option value="fee_issue">Fee / Receipt Issue</option>
                <option value="other">Other Civic Issue</option>
              </GlassInput>

              <GlassInput
                id="cmp-priority"
                label="Urgency"
                as="select"
                value={form.priority}
                onChange={(e) => setForm({ ...form, priority: e.target.value })}
              >
                <option value="high">High (Urgent)</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </GlassInput>
            </div>

            <GlassInput
              id="cmp-subject"
              label="Subject / Short Title"
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
              valid={form.subject.trim().length > 4}
              required
            />

            <GlassInput
              id="cmp-loc"
              label="Incident Location"
              icon={MapPin}
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
            />

            <GlassInput
              id="cmp-desc"
              label="Describe what happened"
              as="textarea"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              required
            />

            <GlassButton type="submit" variant="primary" size="lg" pulse disabled={submitting} className="w-full">
              <Send className="w-4 h-4" />
              {submitting ? 'Submitting...' : t('complaints.submitTicket')}
            </GlassButton>
          </form>
        </GlassCard>

        {/* Tickets List */}
        <div className="lg:col-span-7 space-y-4 relative z-10">
          <h2 className="font-display font-bold text-lg text-white flex items-center gap-3">
            <GlassIconTile icon={MessageSquareWarning} size="md" active />
            {t('complaints.myTickets')} ({tickets.length})
          </h2>

          {loading ? (
            <GlassSkeleton className="h-56 rounded-[28px]" />
          ) : tickets.length === 0 ? (
            <GlassCard className="p-8 text-center text-sm text-white/60">
              No grievances filed yet. If you face any harassment or eviction threat, submit a ticket on the left.
            </GlassCard>
          ) : (
            tickets.map((tk) => (
              <GlassCard key={tk.id} tilt={false} className="p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-[#FF8A3D]">{tk.ticket_no}</span>
                    <span className="px-2.5 py-0.5 rounded-full bg-white/10 text-[10px] font-semibold uppercase text-white/80">
                      {tk.category.replace('_', ' ')}
                    </span>
                  </div>
                  <span className={`px-3 py-1 rounded-full border text-[11px] font-bold uppercase ${statusPill[tk.status] || statusPill.open}`}>
                    {tk.status.replace('_', ' ')}
                  </span>
                </div>

                <h3 className="font-display font-bold text-base text-white">{tk.subject}</h3>
                <p className="text-xs sm:text-sm text-white/75 leading-relaxed">{tk.description}</p>

                {tk.officer_notes && (
                  <div className="rounded-2xl bg-[#3DDC97]/10 border border-[#3DDC97]/30 p-3 text-xs text-white/90">
                    <strong className="text-[#3DDC97]">Inspector Note ({tk.assigned_to || 'TVC Desk'}): </strong>
                    {tk.officer_notes}
                  </div>
                )}

                <div className="pt-2 border-t border-white/10 flex items-center justify-between text-[11px] text-white/55">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3 h-3" /> Filed {new Date(tk.created_at).toLocaleDateString('en-IN')}
                  </span>
                  {tk.assigned_to && (
                    <span className="inline-flex items-center gap-1 text-white/75">
                      <CheckCircle2 className="w-3 h-3 text-[#FF8A3D]" /> Assigned: {tk.assigned_to}
                    </span>
                  )}
                </div>
              </GlassCard>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
