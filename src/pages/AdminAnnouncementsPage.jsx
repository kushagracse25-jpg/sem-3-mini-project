import React, { useEffect, useState } from 'react';
import { Megaphone, Send } from 'lucide-react';
import { apiRequest } from '../utils/api';
import { useToast } from '../context/ToastContext';
import { GlassCard } from '../components/glass/GlassCard';
import { GlassButton } from '../components/glass/GlassButton';
import { GlassInput } from '../components/glass/GlassInput';
import { GlassIconTile } from '../components/glass/GlassIconTile';

export function AdminAnnouncementsPage() {
  const { showToast } = useToast();
  const [items, setItems] = useState([]);
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [category, setCategory] = useState('general');
  const [sending, setSending] = useState(false);

  const load = () => {
    apiRequest('/announcements').then((res) => setItems(res.items || []));
  };

  useEffect(() => {
    load();
  }, []);

  const handlePublish = async (e) => {
    e.preventDefault();
    if (!title.trim() || !message.trim()) {
      showToast('Enter both title and announcement message.', 'error');
      return;
    }
    setSending(true);
    try {
      const res = await apiRequest('/announcements', {
        method: 'POST',
        body: JSON.stringify({ title, message, category }),
      });
      showToast(`Broadcast delivered to ${res.broadcastCount} vendor notification centers!`, 'success');
      setTitle('');
      setMessage('');
      load();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-6 pb-14 pt-2">
      <div className="flex items-center gap-3">
        <GlassIconTile icon={Megaphone} active motionType="bell" size="md" />
        <div>
          <h1 className="font-display font-bold text-3xl text-white">Broadcast Announcements</h1>
          <p className="text-xs text-white/60">
            Announcements posted here appear instantaneously in every registered vendor’s Notification Center
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <GlassCard tilt={false} className="lg:col-span-5 p-7 relative z-20 space-y-4 h-fit">
          <h2 className="font-display font-bold text-lg text-white">New Official Broadcast</h2>
          <form onSubmit={handlePublish} className="space-y-4">
            <GlassInput
              id="ann-cat"
              label="Category"
              as="select"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="general">General Advisory</option>
              <option value="scheme">Scheme / Loan Camp</option>
              <option value="zone">Zone Update</option>
              <option value="renewal">Renewal Reminder</option>
            </GlassInput>

            <GlassInput
              id="ann-title"
              label="Announcement Headline"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />

            <GlassInput
              id="ann-msg"
              label="Message to All Vendors"
              as="textarea"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              required
            />

            <GlassButton type="submit" variant="primary" size="lg" pulse disabled={sending} className="w-full">
              <Send className="w-4 h-4" />
              {sending ? 'Broadcasting...' : 'Publish to All Vendors'}
            </GlassButton>
          </form>
        </GlassCard>

        <div className="lg:col-span-7 space-y-3">
          <h2 className="font-display font-bold text-lg text-white">Published History ({items.length})</h2>
          {items.map((a) => (
            <GlassCard key={a.id} tilt={false} className="p-5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-0.5 rounded-full bg-[#FF6A1A]/20 border border-[#FF8A3D]/40 text-[#FF8A3D] text-[10px] font-bold uppercase">
                  {a.category}
                </span>
                <span className="text-[11px] text-white/50">
                  {new Date(a.created_at).toLocaleString('en-IN')}
                </span>
              </div>
              <h3 className="font-display font-bold text-base text-white">{a.title}</h3>
              <p className="text-xs sm:text-sm text-white/75 leading-relaxed">{a.message}</p>
            </GlassCard>
          ))}
        </div>
      </div>
    </div>
  );
}
