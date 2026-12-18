import React, { useMemo, useState } from 'react';
import { ExternalLink, LocateFixed, MapPin, Navigation, Route, Store } from 'lucide-react';

interface GoogleRouteMapProps {
  originName?: string;
  currentLocation?: string;
  destAddress?: string;
  destCity: string;
  progressPercent?: number;
  statusLabel?: string;
  compact?: boolean;
}

type GoogleMapFocus = 'directions' | 'shop_pin' | 'current_hub' | 'destination';

export const GoogleRouteMap: React.FC<GoogleRouteMapProps> = ({
  originName = 'Hosur, Tamil Nadu',
  currentLocation,
  destAddress,
  destCity,
  progressPercent = 50,
  statusLabel,
  compact = false,
}) => {
  const [focus, setFocus] = useState<GoogleMapFocus>('directions');

  const apiKey = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined)?.trim() || '';

  const originQuery = useMemo(() => {
    const clean = (originName || 'Hosur, Tamil Nadu')
      .replace(/Atelier|Flagship|Store|Desk|Vault/gi, '')
      .trim();
    if (!clean || clean.toLowerCase().includes('mumbai')) return 'Hosur, Tamil Nadu, India';
    return clean.toLowerCase().includes('india') ? clean : `${clean}, India`;
  }, [originName]);

  const destinationQuery = useMemo(() => {
    const combined = [destAddress, destCity].filter(Boolean).join(', ').trim();
    if (!combined) return 'Hosur, Tamil Nadu, India';
    return combined.toLowerCase().includes('india') ? combined : `${combined}, India`;
  }, [destAddress, destCity]);

  const currentHubQuery = useMemo(() => {
    const raw = (currentLocation || '').trim();
    if (!raw || raw.toLowerCase().includes('tailoring desk') || raw.toLowerCase().includes('hosur')) {
      return originQuery;
    }
    if (progressPercent >= 85) return destinationQuery;
    return raw.toLowerCase().includes('india') ? raw : `${raw}, India`;
  }, [currentLocation, originQuery, destinationQuery, progressPercent]);

  const embedUrl = useMemo(() => {
    const encOrigin = encodeURIComponent(originQuery);
    const encDest = encodeURIComponent(destinationQuery);
    const encHub = encodeURIComponent(currentHubQuery);

    if (apiKey) {
      const encKey = encodeURIComponent(apiKey);
      if (focus === 'directions') {
        const waypointParam =
          currentHubQuery && currentHubQuery !== originQuery && currentHubQuery !== destinationQuery
            ? `&waypoints=${encHub}`
            : '';
        return `https://www.google.com/maps/embed/v1/directions?key=${encKey}&origin=${encOrigin}&destination=${encDest}${waypointParam}&mode=driving`;
      }
      if (focus === 'shop_pin') {
        return `https://www.google.com/maps/embed/v1/place?key=${encKey}&q=${encOrigin}&zoom=13`;
      }
      if (focus === 'current_hub') {
        return `https://www.google.com/maps/embed/v1/place?key=${encKey}&q=${encHub}&zoom=12`;
      }
      return `https://www.google.com/maps/embed/v1/place?key=${encKey}&q=${encDest}&zoom=13`;
    }

    // Zero-key public Google Maps embed fallback
    const encShopQuery = originQuery.toLowerCase().includes('hosur') ? '12.7409,77.8253' : encOrigin;
    if (focus === 'directions') {
      return `https://maps.google.com/maps?saddr=${encOrigin}&daddr=${encDest}&t=m&z=6&output=embed`;
    }
    if (focus === 'shop_pin') {
      return `https://maps.google.com/maps?q=${encShopQuery}&t=m&z=14&output=embed`;
    }
    if (focus === 'current_hub') {
      return `https://maps.google.com/maps?saddr=${encOrigin}&daddr=${encHub}&t=m&z=11&output=embed`;
    }
    return `https://maps.google.com/maps?saddr=${encHub}&daddr=${encDest}&t=m&z=12&output=embed`;
  }, [apiKey, focus, originQuery, destinationQuery, currentHubQuery]);

  const externalDirectionsUrl = useMemo(() => {
    const encOrigin = encodeURIComponent(originQuery);
    const encDest = encodeURIComponent(destinationQuery);
    const waypoint =
      currentHubQuery && currentHubQuery !== originQuery && currentHubQuery !== destinationQuery
        ? `&waypoints=${encodeURIComponent(currentHubQuery)}`
        : '';
    return `https://www.google.com/maps/dir/?api=1&origin=${encOrigin}&destination=${encDest}${waypoint}&travelmode=driving`;
  }, [originQuery, destinationQuery, currentHubQuery]);

  const showTransitBadge = Boolean(
    currentLocation &&
      currentLocation.trim() &&
      !currentLocation.toLowerCase().includes('flagship store') &&
      !currentLocation.toLowerCase().includes('tailoring desk') &&
      currentLocation.toLowerCase() !== destCity.toLowerCase()
  );

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs">
      {/* Map Controls Strip */}
      <div className="px-3.5 py-2.5 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setFocus('directions')}
            className={`px-2.5 py-1 rounded-md text-[11px] font-medium flex items-center gap-1.5 transition-colors cursor-pointer ${
              focus === 'directions'
                ? 'bg-amber-400 text-slate-950 font-semibold'
                : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
            }`}
          >
            <Route className="w-3 h-3" />
            <span>Full Route</span>
          </button>
          <button
            type="button"
            onClick={() => setFocus('shop_pin')}
            className={`px-2.5 py-1 rounded-md text-[11px] font-medium flex items-center gap-1.5 transition-colors cursor-pointer ${
              focus === 'shop_pin'
                ? 'bg-amber-400 text-slate-950 font-semibold'
                : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
            }`}
          >
            <Store className="w-3 h-3" />
            <span>Shop Pin</span>
          </button>
          <button
            type="button"
            onClick={() => setFocus('current_hub')}
            className={`px-2.5 py-1 rounded-md text-[11px] font-medium flex items-center gap-1.5 transition-colors cursor-pointer ${
              focus === 'current_hub'
                ? 'bg-amber-400 text-slate-950 font-semibold'
                : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
            }`}
          >
            <LocateFixed className="w-3 h-3" />
            <span>Current Transit</span>
          </button>
          <button
            type="button"
            onClick={() => setFocus('destination')}
            className={`px-2.5 py-1 rounded-md text-[11px] font-medium flex items-center gap-1.5 transition-colors cursor-pointer ${
              focus === 'destination'
                ? 'bg-amber-400 text-slate-950 font-semibold'
                : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
            }`}
          >
            <MapPin className="w-3 h-3" />
            <span>Client Address</span>
          </button>
        </div>

        <a
          href={externalDirectionsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-300 hover:text-amber-200 transition-colors"
        >
          <Navigation className="w-3 h-3" />
          <span>Open in Google Maps</span>
          <ExternalLink className="w-3 h-3" />
        </a>
      </div>

      {/* Live Google Maps Interactive Frame */}
      <div className={`relative w-full bg-slate-100 ${compact ? 'h-[260px]' : 'h-[340px]'}`}>
        <iframe
          key={embedUrl}
          title={`Google Maps ${focus} view from ${originQuery} to ${destinationQuery}`}
          src={embedUrl}
          className="w-full h-full border-0 bg-slate-100"
          style={{ colorScheme: 'light' }}
          loading="eager"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
      </div>

      {/* Waypoint Metadata Footer */}
      <div className="px-3.5 py-2 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-600">
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <span className="font-medium text-slate-700 truncate max-w-[180px]">Shop: {originQuery}</span>
          <span className="text-slate-400">&rarr;</span>
          {showTransitBadge && (
            <>
              <span className="text-amber-800 bg-amber-50 border border-amber-200 px-1.5 py-0.5 rounded font-medium truncate max-w-[190px]">
                {currentLocation}
              </span>
              <span className="text-slate-400">&rarr;</span>
            </>
          )}
          <span className="font-semibold text-slate-900 truncate max-w-[230px]">
            Client: {destAddress ? `${destAddress}, ` : ''}{destCity}
          </span>
        </div>
        {statusLabel && (
          <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-700">
            {statusLabel} ({progressPercent}%)
          </span>
        )}
      </div>
    </div>
  );
};
