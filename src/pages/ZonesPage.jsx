import React, { useEffect, useState } from 'react';
import { MapPin, Clock, Users, Filter } from 'lucide-react';
import { apiRequest } from '../utils/api';
import { useLanguage } from '../context/LanguageContext';
import { GlassCard } from '../components/glass/GlassCard';
import { GlassIconTile } from '../components/glass/GlassIconTile';
import { GlassSkeleton } from '../components/glass/GlassSkeleton';
import { ZoneMap } from '../components/shared/ZoneMap';

export function ZonesPage() {
  const { t } = useLanguage();
  const [zones, setZones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState('all');
  const [selectedZone, setSelectedZone] = useState(null);

  useEffect(() => {
    apiRequest('/zones')
      .then((res) => setZones(res.items || []))
      .finally(() => setLoading(false));
  }, []);

  const filtered = filterType === 'all' ? zones : zones.filter((z) => z.zone_type === filterType);

  const typeBadges = {
    vending: { label: 'Vending Zone', color: 'text-[#3DDC97]', dot: 'bg-[#3DDC97]', border: 'border-[#3DDC97]/40 bg-[#3DDC97]/15' },
    restricted: { label: 'Restricted', color: 'text-[#FFC145]', dot: 'bg-[#FFC145]', border: 'border-[#FFC145]/40 bg-[#FFC145]/15' },
    no_vending: { label: 'No-Vending', color: 'text-[#FF5A5F]', dot: 'bg-[#FF5A5F]', border: 'border-[#FF5A5F]/40 bg-[#FF5A5F]/15' },
  };

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pt-2">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#FF8A3D]">
            <MapPin className="w-3.5 h-3.5" /> Town Vending Committee Geo-Registry
          </div>
          <h1 className="font-display font-bold text-3xl text-white">{t('zones.title')}</h1>
          <p className="text-sm text-white/65">{t('zones.subtitle')}</p>
        </div>

        {/* Filter pills */}
        <div className="liquid-glass rounded-full p-1 inline-flex flex-wrap items-center gap-1">
          {[
            { id: 'all', label: 'All Zones' },
            { id: 'vending', label: 'Vending (Green)' },
            { id: 'restricted', label: 'Restricted (Amber)' },
            { id: 'no_vending', label: 'No-Vending (Red)' },
          ].map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilterType(f.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                filterType === f.id
                  ? 'bg-[#FF6A1A] text-white shadow-[0_0_16px_rgba(255,106,26,0.5)]'
                  : 'text-white/70 hover:text-white'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <GlassSkeleton className="h-[460px] rounded-[28px]" />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <GlassCard tilt={false} className="lg:col-span-8 p-3">
            <ZoneMap
              zones={filtered}
              selectedZoneId={selectedZone?.id}
              onSelectZone={setSelectedZone}
              heightClass="h-[480px]"
            />
          </GlassCard>

          <div className="lg:col-span-4 space-y-3 max-h-[504px] overflow-y-auto pr-1">
            {filtered.map((z) => {
              const badge = typeBadges[z.zone_type] || typeBadges.vending;
              const isSelected = selectedZone?.id === z.id;
              return (
                <GlassCard
                  key={z.id}
                  tilt={false}
                  onClick={() => setSelectedZone(z)}
                  className={`p-4 cursor-pointer transition-all ${
                    isSelected ? 'border-[#FF8A3D] shadow-[0_0_24px_rgba(255,106,26,0.28)]' : ''
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <GlassIconTile icon={MapPin} size="sm" active={isSelected} />
                      <div>
                        <h3 className="font-semibold text-sm text-white">{z.name}</h3>
                        <p className="text-[11px] text-white/55">{z.area}</p>
                      </div>
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border shrink-0 ${badge.border} ${badge.color}`}>
                      {badge.label}
                    </span>
                  </div>

                  <p className="text-xs text-white/65 mt-2.5 line-clamp-2">{z.description}</p>

                  <div className="mt-3 pt-2.5 border-t border-white/10 flex items-center justify-between text-[11px] text-white/70">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3 h-3 text-[#FF8A3D]" /> {z.timings}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Users className="w-3 h-3 text-[#3DDC97]" /> {z.active_vendors || 0}/{z.capacity}
                    </span>
                  </div>
                </GlassCard>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
