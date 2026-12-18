import React, { useEffect, useState } from 'react';
import { MapPin, Plus, Trash2 } from 'lucide-react';
import { apiRequest } from '../utils/api';
import { useToast } from '../context/ToastContext';
import { GlassCard } from '../components/glass/GlassCard';
import { GlassButton } from '../components/glass/GlassButton';
import { GlassInput } from '../components/glass/GlassInput';
import { GlassIconTile } from '../components/glass/GlassIconTile';
import { ZoneMap } from '../components/shared/ZoneMap';

export function AdminZonesPage() {
  const { showToast } = useToast();
  const [zones, setZones] = useState([]);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState({
    name: '',
    area: 'Malleshwaram',
    zone_type: 'vending',
    capacity: 60,
    timings: '06:00 AM - 09:30 PM',
    description: '',
    center_lat: 12.9716,
    center_lng: 77.5946,
  });

  const loadZones = () => {
    apiRequest('/zones').then((res) => setZones(res.items || []));
  };

  useEffect(() => {
    loadZones();
  }, []);

  const createZone = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      showToast('Enter a zone name.', 'error');
      return;
    }
    try {
      await apiRequest('/zones', {
        method: 'POST',
        body: JSON.stringify(form),
      });
      showToast('Vending zone added to map!', 'success');
      setForm((f) => ({ ...f, name: '', description: '' }));
      loadZones();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const changeZoneType = async (zoneId, nextType) => {
    try {
      await apiRequest(`/zones/${zoneId}`, {
        method: 'PATCH',
        body: JSON.stringify({ zone_type: nextType }),
      });
      showToast(`Zone updated to ${nextType.replace('_', ' ')}`, 'success');
      loadZones();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const deleteZone = async (zoneId) => {
    try {
      await apiRequest(`/zones/${zoneId}`, { method: 'DELETE' });
      showToast('Zone removed.', 'info');
      loadZones();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div className="space-y-6 pb-14 pt-2">
      <div className="flex items-center gap-3">
        <GlassIconTile icon={MapPin} active size="md" />
        <div>
          <h1 className="font-display font-bold text-3xl text-white">Vending Zone Management</h1>
          <p className="text-xs text-white/60">
            Click anywhere on the map to pick coordinates, or toggle zone classifications below
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <GlassCard tilt={false} className="lg:col-span-7 p-3">
          <ZoneMap
            zones={zones}
            selectedZoneId={selected?.id}
            onSelectZone={setSelected}
            onMapClick={(lat, lng) => {
              setForm((f) => ({ ...f, center_lat: lat, center_lng: lng }));
              showToast(`Selected coordinates: ${lat}, ${lng}`, 'info');
            }}
            heightClass="h-[460px]"
          />
        </GlassCard>

        <GlassCard tilt={false} className="lg:col-span-5 p-7 relative z-20 space-y-4">
          <h2 className="font-display font-bold text-lg text-white flex items-center gap-2 mb-2">
            <Plus className="w-4 h-4 text-[#FF8A3D]" /> Create New Zone
          </h2>
          <form onSubmit={createZone} className="space-y-4">
            <GlassInput
              id="zn-name"
              label="Zone Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <GlassInput
                id="zn-area"
                label="Area / Ward"
                value={form.area}
                onChange={(e) => setForm({ ...form, area: e.target.value })}
                required
              />
              <GlassInput
                id="zn-type"
                label="Classification"
                as="select"
                value={form.zone_type}
                onChange={(e) => setForm({ ...form, zone_type: e.target.value })}
              >
                <option value="vending">Vending (Green)</option>
                <option value="restricted">Restricted (Amber)</option>
                <option value="no_vending">No-Vending (Red)</option>
              </GlassInput>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <GlassInput
                id="zn-lat"
                label="Latitude (Click Map)"
                type="number"
                step="0.0001"
                value={form.center_lat}
                onChange={(e) => setForm({ ...form, center_lat: e.target.value })}
              />
              <GlassInput
                id="zn-lng"
                label="Longitude (Click Map)"
                type="number"
                step="0.0001"
                value={form.center_lng}
                onChange={(e) => setForm({ ...form, center_lng: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <GlassInput
                id="zn-cap"
                label="Stall Capacity"
                type="number"
                value={form.capacity}
                onChange={(e) => setForm({ ...form, capacity: e.target.value })}
              />
              <GlassInput
                id="zn-time"
                label="Permitted Timings"
                value={form.timings}
                onChange={(e) => setForm({ ...form, timings: e.target.value })}
              />
            </div>
            <GlassInput
              id="zn-desc"
              label="Zone Guidelines"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
            <GlassButton type="submit" variant="primary" size="md" pulse className="w-full">
              Add Zone to Registry
            </GlassButton>
          </form>
        </GlassCard>
      </div>

      {/* Zone Quick Toggle Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {zones.map((z) => (
          <GlassCard key={z.id} tilt={false} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="font-semibold text-sm text-white truncate">{z.name}</p>
              <p className="text-xs text-white/55">{z.area} • {z.timings}</p>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              {['vending', 'restricted', 'no_vending'].map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => changeZoneType(z.id, type)}
                  className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase border transition-all ${
                    z.zone_type === type
                      ? type === 'vending'
                        ? 'bg-[#3DDC97]/25 text-[#3DDC97] border-[#3DDC97]'
                        : type === 'restricted'
                          ? 'bg-[#FFC145]/25 text-[#FFC145] border-[#FFC145]'
                          : 'bg-[#FF5A5F]/25 text-[#FF5A5F] border-[#FF5A5F]'
                      : 'bg-white/5 text-white/55 border-white/10 hover:text-white'
                  }`}
                >
                  {type.replace('_', ' ')}
                </button>
              ))}
              <button
                type="button"
                onClick={() => deleteZone(z.id)}
                aria-label="Delete zone"
                className="p-1.5 rounded-full text-white/45 hover:text-[#FF5A5F] transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </GlassCard>
        ))}
      </div>
    </div>
  );
}
