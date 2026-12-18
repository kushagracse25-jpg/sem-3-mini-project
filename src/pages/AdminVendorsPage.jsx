import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Users, Search, Download, FileSpreadsheet, ChevronLeft, ChevronRight, MapPin, Table2 } from 'lucide-react';
import { apiRequest, resolveAssetUrl } from '../utils/api';
import { exportVendorsToExcel, exportVendorsToPdf } from '../utils/pdfExport';
import { useToast } from '../context/ToastContext';
import { GlassCard } from '../components/glass/GlassCard';
import { GlassButton } from '../components/glass/GlassButton';
import { GlassInput } from '../components/glass/GlassInput';
import { GlassIconTile } from '../components/glass/GlassIconTile';
import { GlassSkeleton } from '../components/glass/GlassSkeleton';
import { ZoneMap } from '../components/shared/ZoneMap';

export function AdminVendorsPage() {
  const { showToast } = useToast();
  const [searchParams] = useSearchParams();

  const [q, setQ] = useState(searchParams.get('q') || '');
  const [area, setArea] = useState(searchParams.get('area') || '');
  const [vendingType, setVendingType] = useState('');
  const [status, setStatus] = useState(searchParams.get('status') || '');
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);
  const [showMap, setShowMap] = useState(true);

  const [data, setData] = useState({ items: [], total: 0, totalPages: 1 });
  const [mapVendors, setMapVendors] = useState([]);
  const [zones, setZones] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchVendors = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        q,
        area,
        vending_type: vendingType,
        status,
        sort,
        page: String(page),
        limit: '8',
      });
      const mapParams = new URLSearchParams({
        q,
        area,
        vending_type: vendingType,
        status,
        sort,
        page: '1',
        limit: '100',
      });
      const [res, mapRes] = await Promise.all([
        apiRequest(`/vendors?${params.toString()}`),
        apiRequest(`/vendors?${mapParams.toString()}`),
      ]);
      setData(res);
      setMapVendors(mapRes.items || []);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    apiRequest('/zones')
      .then((res) => setZones(res.items || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    fetchVendors();
  }, [q, area, vendingType, status, sort, page]);

  const handleExport = async (kind) => {
    try {
      const params = new URLSearchParams({ area, status });
      const res = await apiRequest(`/vendors/export?${params.toString()}`);
      if (kind === 'excel') {
        exportVendorsToExcel(res.rows || []);
        showToast('Excel (.xlsx) downloaded!', 'success');
      } else {
        exportVendorsToPdf(res.rows || []);
        showToast('PDF Report downloaded!', 'success');
      }
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const badgeColors = {
    approved: 'bg-[#3DDC97]/20 text-[#3DDC97] border-[#3DDC97]/40',
    submitted: 'bg-[#FFC145]/20 text-[#FFC145] border-[#FFC145]/40',
    under_review: 'bg-[#FF6A1A]/20 text-[#FF8A3D] border-[#FF8A3D]/40',
    rejected: 'bg-[#FF5A5F]/20 text-[#FF5A5F] border-[#FF5A5F]/40',
  };

  return (
    <div className="space-y-6 pb-14 pt-2">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <GlassIconTile icon={Users} active size="md" />
          <div>
            <h1 className="font-display font-bold text-3xl text-white">Vendor Database</h1>
            <p className="text-xs text-white/60">{data.total} total vendors matching filters</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <GlassButton variant="glass" size="sm" onClick={() => setShowMap((v) => !v)}>
            {showMap ? <Table2 className="w-4 h-4 text-[#FF8A3D]" /> : <MapPin className="w-4 h-4 text-[#FF8A3D]" />}
            {showMap ? 'Hide Map' : 'Show Map'}
          </GlassButton>
          <GlassButton variant="glass" size="sm" onClick={() => handleExport('excel')}>
            <FileSpreadsheet className="w-4 h-4 text-[#3DDC97]" /> Export Excel
          </GlassButton>
          <GlassButton variant="primary" size="sm" onClick={() => handleExport('pdf')}>
            <Download className="w-4 h-4" /> Export PDF Report
          </GlassButton>
        </div>
      </div>

      {/* Filters */}
      <GlassCard tilt={false} className="p-5 sm:p-6 relative z-20 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <GlassInput
          id="db-search"
          label="Search name, ID, phone"
          icon={Search}
          value={q}
          onChange={(e) => {
            setPage(1);
            setQ(e.target.value);
          }}
        />
        <GlassInput
          id="db-area"
          label="Area / Ward"
          as="select"
          value={area}
          onChange={(e) => {
            setPage(1);
            setArea(e.target.value);
          }}
        >
          <option value="">All Areas</option>
          {['Malleshwaram', 'Jayanagar', 'KR Market', 'Indiranagar', 'Koramangala', 'Shivajinagar', 'Basavanagudi', 'Rajajinagar', 'Majestic', 'Central'].map((a) => (
            <option key={a} value={a}>{a}</option>
          ))}
        </GlassInput>
        <GlassInput
          id="db-type"
          label="Vending Type"
          as="select"
          value={vendingType}
          onChange={(e) => {
            setPage(1);
            setVendingType(e.target.value);
          }}
        >
          <option value="">All Types</option>
          <option value="stationary">Stationary</option>
          <option value="mobile">Mobile</option>
        </GlassInput>
        <GlassInput
          id="db-status"
          label="Status"
          as="select"
          value={status}
          onChange={(e) => {
            setPage(1);
            setStatus(e.target.value);
          }}
        >
          <option value="">All Statuses</option>
          <option value="approved">Approved</option>
          <option value="under_review">Under Review</option>
          <option value="submitted">Submitted</option>
          <option value="rejected">Rejected</option>
        </GlassInput>
        <GlassInput
          id="db-sort"
          label="Sort By"
          as="select"
          value={sort}
          onChange={(e) => setSort(e.target.value)}
        >
          <option value="newest">Newest First</option>
          <option value="oldest">Oldest First</option>
          <option value="name">Name (A-Z)</option>
          <option value="years">Experience (High-Low)</option>
        </GlassInput>
      </GlassCard>

      {/* Live Vendor Locations + Zones Map */}
      {showMap && (
        <GlassCard tilt={false} className="p-4 sm:p-5 relative z-10 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 px-1">
            <div className="flex items-center gap-2.5">
              <GlassIconTile icon={MapPin} size="sm" active />
              <div>
                <h2 className="font-display font-bold text-base text-white">
                  Vendor Locations & Zone Map ({mapVendors.length} vendors shown)
                </h2>
                <p className="text-[11px] text-white/60">
                  Click any vendor pin or zone polygon to inspect registration & status details
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-[11px] text-white/75">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#3DDC97]" /> Approved
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#FFC145]" /> Pending/Review
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#FF5A5F]" /> Rejected
              </span>
            </div>
          </div>
          <ZoneMap zones={zones} vendors={mapVendors} heightClass="h-[360px]" />
        </GlassCard>
      )}

      {/* Table */}
      <GlassCard tilt={false} className="p-4 sm:p-6 relative z-10">
        {loading ? (
          <GlassSkeleton className="h-80 rounded-2xl" />
        ) : data.items.length === 0 ? (
          <p className="text-center py-12 text-sm text-white/60">No vendors found matching these filters.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-white/10 text-white/55 text-[11px] uppercase tracking-wider">
                  <th className="py-3 px-3">Vendor</th>
                  <th className="py-3 px-3">Vendor ID</th>
                  <th className="py-3 px-3">Area & Spot</th>
                  <th className="py-3 px-3">Category</th>
                  <th className="py-3 px-3">Type</th>
                  <th className="py-3 px-3">Years</th>
                  <th className="py-3 px-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {data.items.map((v) => (
                  <tr key={v.id} className="hover:bg-white/[0.04] transition-colors">
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-2.5">
                        <img
                          src={resolveAssetUrl(v.photo_url)}
                          alt={v.full_name}
                          className="w-9 h-9 rounded-xl object-cover border border-white/20 shrink-0"
                        />
                        <div>
                          <p className="font-semibold text-white">{v.full_name}</p>
                          <p className="text-[11px] text-white/55">{v.phone}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-3 font-mono text-xs text-[#FF8A3D]">{v.vendor_uid}</td>
                    <td className="py-3 px-3">
                      <p className="text-white/90">{v.area}</p>
                      <p className="text-[11px] text-white/50 truncate max-w-[180px]">{v.vending_location}</p>
                    </td>
                    <td className="py-3 px-3 text-white/80">{v.goods_category}</td>
                    <td className="py-3 px-3 capitalize text-white/75">{v.vending_type}</td>
                    <td className="py-3 px-3 text-white/75">{v.years_of_vending}y</td>
                    <td className="py-3 px-3">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase border ${
                          badgeColors[v.status] || badgeColors.submitted
                        }`}
                      >
                        {v.status.replace('_', ' ')}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        <div className="mt-5 pt-4 border-t border-white/10 flex items-center justify-between text-xs text-white/70">
          <span>
            Page <strong>{data.page}</strong> of <strong>{data.totalPages}</strong>
          </span>
          <div className="flex items-center gap-2">
            <GlassButton
              size="sm"
              variant="glass"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              <ChevronLeft className="w-4 h-4" /> Prev
            </GlassButton>
            <GlassButton
              size="sm"
              variant="glass"
              disabled={page >= data.totalPages}
              onClick={() => setPage((p) => Math.min(data.totalPages, p + 1))}
            >
              Next <ChevronRight className="w-4 h-4" />
            </GlassButton>
          </div>
        </div>
      </GlassCard>
    </div>
  );
}
