import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
} from 'recharts';
import {
  Users,
  Clock,
  CheckCircle2,
  MessageSquareWarning,
  ArrowUpRight,
  QrCode,
  TrendingUp,
} from 'lucide-react';
import { apiRequest } from '../utils/api';
import { GlassCard } from '../components/glass/GlassCard';
import { GlassIconTile } from '../components/glass/GlassIconTile';
import { GlassSkeleton } from '../components/glass/GlassSkeleton';
import { AnimatedNumber } from '../components/glass/AnimatedNumber';
import { GlassButton } from '../components/glass/GlassButton';

const DONUT_COLORS = {
  open: '#FFC145',
  in_progress: '#FF6A1A',
  resolved: '#3DDC97',
  closed: '#94A3B8',
};

function GlassChartTooltip({ active, payload, label }) {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="liquid-glass-dark rounded-2xl px-3.5 py-2.5 text-xs shadow-xl border border-white/20">
      {label && <p className="font-bold text-white mb-1">{label}</p>}
      {payload.map((entry) => (
        <p key={entry.name} className="flex items-center justify-between gap-4 text-white/85">
          <span className="capitalize">{entry.name}:</span>
          <span className="font-bold text-[#FF8A3D]">{entry.value}</span>
        </p>
      ))}
    </div>
  );
}

export function AdminDashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeSlice, setActiveSlice] = useState(0);

  useEffect(() => {
    apiRequest('/analytics/admin')
      .then((res) => setData(res))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-6 py-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
          {[1, 2, 3, 4].map((i) => (
            <GlassSkeleton key={i} className="h-40 rounded-[28px]" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <GlassSkeleton className="lg:col-span-8 h-80 rounded-[28px]" />
          <GlassSkeleton className="lg:col-span-4 h-80 rounded-[28px]" />
        </div>
      </div>
    );
  }

  const s = data?.summary || {};
  const statCards = [
    {
      label: 'Total Registered Vendors',
      value: s.totalVendors || 0,
      sub1: `${s.approvedVendors || 0} Approved`,
      sub2: `${s.rejectedVendors || 0} Rejected`,
      icon: Users,
      to: '/admin/vendors',
      accent: 'text-white',
    },
    {
      label: 'Pending Applications',
      value: s.pendingVendors || 0,
      sub1: `${s.submittedVendors || 0} Submitted`,
      sub2: `${s.underReviewVendors || 0} Under Review`,
      icon: Clock,
      to: '/admin/applications',
      accent: 'text-[#FFC145]',
    },
    {
      label: 'Active COVs Issued',
      value: s.approvedVendors || 0,
      sub1: 'QR Digital IDs',
      sub2: 'Sec 4 Protected',
      icon: CheckCircle2,
      to: '/admin/vendors?status=approved',
      accent: 'text-[#3DDC97]',
    },
    {
      label: 'Open Grievances',
      value: s.openComplaints || 0,
      sub1: `${s.totalComplaints || 0} Total Logged`,
      sub2: 'TVC Escalation',
      icon: MessageSquareWarning,
      to: '/admin/complaints',
      accent: 'text-[#FF8A3D]',
    },
  ];

  return (
    <div className="space-y-6 pb-14 pt-2">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-[#FF8A3D]">
            Town Vending Committee Console
          </p>
          <h1 className="font-display font-bold text-3xl text-white">Officer Analytics Dashboard</h1>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link to="/verify">
            <GlassButton variant="glass" size="sm">
              <QrCode className="w-4 h-4 text-[#FF8A3D]" /> QR Scanner Verify
            </GlassButton>
          </Link>
          <Link to="/admin/applications">
            <GlassButton variant="primary" size="sm">
              Review Queue ({s.pendingVendors || 0})
            </GlassButton>
          </Link>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {statCards.map((card, i) => (
          <Link key={card.label} to={card.to} className="block group">
            <GlassCard delay={i * 0.05} className="p-5 h-full">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <GlassIconTile icon={card.icon} active size="lg" />
                  <span className="text-xs font-semibold text-white/75">{card.label}</span>
                </div>
                <span className="liquid-glass rounded-xl p-1.5 text-white/60 group-hover:text-[#FF8A3D] transition-colors">
                  <ArrowUpRight className="w-4 h-4" />
                </span>
              </div>
              <div className={`mt-5 font-display font-extrabold text-4xl ${card.accent}`}>
                <AnimatedNumber value={card.value} />
              </div>
              <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-[11px] text-white/65">
                <span>{card.sub1}</span>
                <span>{card.sub2}</span>
              </div>
            </GlassCard>
          </Link>
        ))}
      </div>

      {/* Charts Row 1: Applications Over Time Area Chart + Complaint Status Donut */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <GlassCard tilt={false} className="lg:col-span-8 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <GlassIconTile icon={TrendingUp} size="md" active />
              <div>
                <h2 className="font-display font-bold text-lg text-white">Applications & Approvals Over Time</h2>
                <p className="text-xs text-white/55">8-week registration velocity</p>
              </div>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data?.applicationsOverTime || []}>
                <defs>
                  <linearGradient id="gradApps" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#FF6A1A" stopOpacity={0.55} />
                    <stop offset="95%" stopColor="#FF6A1A" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="gradApproved" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3DDC97" stopOpacity={0.45} />
                    <stop offset="95%" stopColor="#3DDC97" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                <XAxis dataKey="label" stroke="rgba(255,255,255,0.5)" fontSize={11} />
                <YAxis stroke="rgba(255,255,255,0.5)" fontSize={11} allowDecimals={false} />
                <Tooltip content={<GlassChartTooltip />} />
                <Area
                  type="monotone"
                  dataKey="applications"
                  stroke="#FF6A1A"
                  strokeWidth={2.5}
                  fill="url(#gradApps)"
                />
                <Area
                  type="monotone"
                  dataKey="approved"
                  stroke="#3DDC97"
                  strokeWidth={2}
                  fill="url(#gradApproved)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        {/* Complaint Status Donut with Active Segment Highlight */}
        <GlassCard tilt={false} className="lg:col-span-4 p-6 space-y-4">
          <div>
            <h2 className="font-display font-bold text-lg text-white">Complaint Status</h2>
            <p className="text-xs text-white/55">Hover segments to inspect counts</p>
          </div>

          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data?.complaintStatus || []}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={78}
                  paddingAngle={4}
                  onMouseEnter={(_, idx) => setActiveSlice(idx)}
                >
                  {(data?.complaintStatus || []).map((entry, idx) => (
                    <Cell
                      key={entry.name}
                      fill={DONUT_COLORS[entry.name] || '#FF8A3D'}
                      stroke={idx === activeSlice ? '#FFFFFF' : 'transparent'}
                      strokeWidth={idx === activeSlice ? 2.5 : 0}
                    />
                  ))}
                </Pie>
                <Tooltip content={<GlassChartTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            {(data?.complaintStatus || []).map((c) => (
              <div key={c.name} className="flex items-center justify-between px-2.5 py-1.5 rounded-xl bg-white/[0.04]">
                <span className="flex items-center gap-1.5 capitalize text-white/80">
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ background: DONUT_COLORS[c.name] || '#FF8A3D' }}
                  />
                  {c.name.replace('_', ' ')}
                </span>
                <strong className="text-white">{c.value}</strong>
              </div>
            ))}
          </div>
        </GlassCard>
      </div>

      {/* Charts Row 2: Vendors by Category Bar Chart + Ranked Area List */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <GlassCard tilt={false} className="lg:col-span-7 p-6 space-y-4">
          <h2 className="font-display font-bold text-lg text-white">Vendors by Goods Category</h2>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.byCategory || []} layout="vertical" margin={{ left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis type="number" stroke="rgba(255,255,255,0.5)" fontSize={11} allowDecimals={false} />
                <YAxis type="category" dataKey="name" stroke="rgba(255,255,255,0.75)" fontSize={11} width={130} />
                <Tooltip content={<GlassChartTooltip />} />
                <Bar dataKey="value" fill="#FF6A1A" radius={[0, 10, 10, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        {/* Ranked Ward List with Arrow Buttons */}
        <GlassCard tilt={false} className="lg:col-span-5 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-lg text-white">Top Wards by Vendor Count</h2>
            <Link to="/admin/vendors" className="text-xs text-[#FF8A3D] hover:underline">
              View All
            </Link>
          </div>
          <div className="space-y-2.5">
            {(data?.byArea || []).slice(0, 6).map((area, idx) => (
              <Link
                key={area.name}
                to={`/admin/vendors?area=${encodeURIComponent(area.name)}`}
                className="flex items-center justify-between p-3 rounded-2xl bg-white/[0.04] hover:bg-[#FF6A1A]/15 border border-white/10 hover:border-[#FF8A3D]/40 transition-all group"
              >
                <div className="flex items-center gap-3">
                  <span className="w-7 h-7 rounded-xl bg-white/10 flex items-center justify-center text-xs font-bold text-[#FF8A3D]">
                    {idx + 1}
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-white">{area.name}</p>
                    <p className="text-[11px] text-white/55">{area.approved} approved</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-white">{area.total}</span>
                  <span className="liquid-glass rounded-xl p-1.5 text-white/60 group-hover:text-[#FF8A3D]">
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
