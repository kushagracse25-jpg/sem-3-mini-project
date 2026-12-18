import React, { useEffect, useRef } from 'react';
import L from 'leaflet';

const ZONE_COLORS = {
  vending: { stroke: '#3DDC97', fill: '#3DDC97', label: 'Approved Vending Zone' },
  restricted: { stroke: '#FFC145', fill: '#FFC145', label: 'Time-Restricted Zone' },
  no_vending: { stroke: '#FF5A5F', fill: '#FF5A5F', label: 'No-Vending Zone' },
};

const VENDOR_STATUS_COLORS = {
  approved: '#3DDC97',
  under_review: '#FFC145',
  submitted: '#FFC145',
  rejected: '#FF5A5F',
};

export function ZoneMap({
  zones = [],
  vendors = [],
  selectedZoneId = null,
  onSelectZone,
  onMapClick,
  heightClass = 'h-[460px]',
}) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const layerGroupRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [12.9716, 77.5946],
      zoom: 12,
      zoomControl: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 18,
    }).addTo(map);

    layerGroupRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    if (onMapClick) {
      map.on('click', (e) => {
        onMapClick(Number(e.latlng.lat.toFixed(5)), Number(e.latlng.lng.toFixed(5)));
      });
    }

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const group = layerGroupRef.current;
    if (!map || !group) return;

    group.clearLayers();

    zones.forEach((zone) => {
      const style = ZONE_COLORS[zone.zone_type] || ZONE_COLORS.vending;
      const isSelected = selectedZoneId === zone.id;

      const popupHtml = `
        <div style="min-width:210px;padding:4px 2px">
          <div style="font-size:10px;font-weight:700;text-transform:uppercase;color:${style.stroke};margin-bottom:4px">
            ${style.label}
          </div>
          <div style="font-size:14px;font-weight:700;color:#fff;margin-bottom:4px">${zone.name}</div>
          <div style="font-size:12px;color:rgba(255,255,255,0.72);margin-bottom:6px">${zone.description || ''}</div>
          <div style="font-size:11px;color:rgba(255,255,255,0.85)">
            <strong>Area:</strong> ${zone.area}<br/>
            <strong>Timings:</strong> ${zone.timings}<br/>
            <strong>Capacity:</strong> ${zone.active_vendors || 0} / ${zone.capacity || 0} stalls
          </div>
        </div>
      `;

      if (Array.isArray(zone.polygon_coords) && zone.polygon_coords.length >= 3) {
        const poly = L.polygon(zone.polygon_coords, {
          color: style.stroke,
          fillColor: style.fill,
          fillOpacity: isSelected ? 0.42 : 0.22,
          weight: isSelected ? 3.5 : 2,
        }).bindPopup(popupHtml);

        poly.on('click', () => onSelectZone?.(zone));
        poly.addTo(group);
      }

      const marker = L.circleMarker([zone.center_lat, zone.center_lng], {
        radius: isSelected ? 10 : 7,
        color: '#FFFFFF',
        weight: 2,
        fillColor: style.fill,
        fillOpacity: 0.95,
      }).bindPopup(popupHtml);

      marker.on('click', () => onSelectZone?.(zone));
      marker.addTo(group);

      if (isSelected) {
        map.flyTo([zone.center_lat, zone.center_lng], 14, { duration: 0.8 });
        marker.openPopup();
      }
    });

    vendors.forEach((v) => {
      if (!v.lat || !v.lng) return;
      const color = VENDOR_STATUS_COLORS[v.status] || '#FF8A3D';
      const vendorPopup = `
        <div style="min-width:190px;padding:4px 2px">
          <div style="font-size:10px;font-weight:700;text-transform:uppercase;color:${color};margin-bottom:4px">
            ${String(v.status || '').replace('_', ' ')} • ${v.vendor_uid}
          </div>
          <div style="font-size:14px;font-weight:700;color:#fff;margin-bottom:2px">${v.full_name}</div>
          <div style="font-size:11px;color:rgba(255,255,255,0.75)">
            ${v.goods_category} (${v.vending_type})<br/>
            <strong>Area:</strong> ${v.area}<br/>
            <strong>Spot:</strong> ${v.vending_location}
          </div>
        </div>
      `;
      L.circleMarker([v.lat, v.lng], {
        radius: 6,
        color: '#FFFFFF',
        weight: 1.5,
        fillColor: color,
        fillOpacity: 0.95,
      })
        .bindPopup(vendorPopup)
        .addTo(group);
    });
  }, [zones, vendors, selectedZoneId]);

  return (
    <div
      ref={containerRef}
      className={`w-full ${heightClass} rounded-[24px] overflow-hidden border border-white/15 shadow-inner z-10`}
      aria-label="Interactive Vending Zones Map"
    />
  );
}
