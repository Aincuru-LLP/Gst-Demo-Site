import { useState, type PointerEvent } from 'react';
import { insideIndia, nearestPlace, parseCoordinates, placeText, PLACES, type Place } from '../data/geo';
import { now } from '../lib/dates';
import Modal from './Modal';

// Rough outline of India as longitude/latitude pairs; enough to recognise the map without any map service.
const OUTLINE = '74,37 77,35.5 79,33 78.7,31.3 81,30 84,28.4 88,27.8 88.2,26.4 89.8,26.7 92,26.9 92,27.8 95,29.2 97.3,28 95.2,26.6 94.5,24.5 93.3,24 92.7,22 91.3,23.4 92.3,25 89.8,25.2 88.4,24.8 89,22 87,21.4 85,19.6 82.3,16.7 80.2,15.6 80.2,13.2 79.8,10.3 78,8.4 77.5,8 76.3,9.8 74.8,13 73.3,16.5 72.8,19.2 72.8,21.2 70.8,20.8 69,22.3 68.2,23.7 71,24.6 70,27.8 72.5,29.8 74.6,31.6 74,33.5';
const X = (lng: number) => lng * 20, Y = (lat: number) => (40 - lat) * 21;

export interface Spot { place: Place; lat: number; lng: number }
interface Props { onConfirm: (spot: Spot) => void; locked?: string }
const OUTSIDE = 'The location you are trying to select is outside the territorial boundaries of India.';

export default function MapPicker({ onConfirm, locked }: Props) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [pin, setPin] = useState({ lat: 28.61, lng: 77.2 });
  const [centre, setCentre] = useState(pin);
  const [zoom, setZoom] = useState(1);
  const [spot, setSpot] = useState<Spot | null>(null);
  const [message, setMessage] = useState('drag the marker to your location');
  const [down, setDown] = useState('');
  const w = 900 / zoom, h = 270 / zoom;
  const left = X(centre.lng) - w / 2, top = Y(centre.lat) - h / 2;

  const go = (lat: number, lng: number, exact?: Place, recentre = true) => {
    setOpen(false);
    setPin({ lat, lng });
    if (recentre) { setCentre({ lat, lng }); setZoom((z) => Math.max(z, 3)); }
    if (!insideIndia(lat, lng)) { setSpot(null); setMessage(OUTSIDE); return; }
    setSpot({ place: exact ?? nearestPlace(lat, lng), lat, lng });
  };
  const text = query.trim().toLowerCase();
  const coords = parseCoordinates(query);
  const hits = text.length < 2 || coords ? [] : PLACES.filter((x) => placeText(x).toLowerCase().includes(text) || x.landmark.toLowerCase().includes(text)).slice(0, 6);
  const search = () => {
    if (text === 'mapdown') setDown(now()); // demo switch for the "maps services are unavailable" message
    else if (coords) go(coords.lat, coords.lng);
    else if (hits[0]) go(hits[0].lat, hits[0].lng, hits[0]);
  };
  const drag = (e: PointerEvent<SVGGElement>) => {
    if (locked || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const box = e.currentTarget.ownerSVGElement!.getBoundingClientRect();
    const x = left + ((e.clientX - box.left) / box.width) * w, y = top + ((e.clientY - box.top) / box.height) * h;
    go(Number((40 - y / 21).toFixed(6)), Number((x / 20).toFixed(6)), undefined, false);
  };
  const px = ((X(pin.lng) - left) / w) * 100, py = ((Y(pin.lat) - top) / h) * 100;

  return (
    <div className="relative border border-[#ccc] h-[270px] overflow-hidden bg-[#a9d3f0]" data-testid="map">
      <svg viewBox={`${left} ${top} ${w} ${h}`} preserveAspectRatio="none" className="w-full h-full block" role="img" aria-label="Demo map of India">
        <polygon points={OUTLINE.split(' ').map((q) => { const [a, b] = q.split(',').map(Number); return `${X(a)},${Y(b)}`; }).join(' ')} fill="#e6edc8" stroke="#8aa36b" strokeWidth={1.5 / zoom} />
        {PLACES.filter((x, i) => PLACES.findIndex((q) => q.city === x.city) === i).map((x) => (
          <g key={x.pin}><circle cx={X(x.lng)} cy={Y(x.lat)} r={2.4 / zoom} fill="#777" /><text x={X(x.lng) + 5 / zoom} y={Y(x.lat) + 3 / zoom} fontSize={9 / zoom} fill="#444">{x.city}</text></g>
        ))}
        <g data-testid="map-pin" transform={`translate(${X(pin.lng)} ${Y(pin.lat)}) scale(${1 / zoom})`} style={{ cursor: locked ? 'not-allowed' : 'grab', touchAction: 'none' }}
          onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)} onPointerMove={drag}>
          <path d="M0 0C-4-9-10-13-10-20a10 10 0 1 1 20 0C10-13 4-9 0 0z" fill="#0c5a1f" stroke="#fff" /><circle cy="-20" r="4" fill="#fff" />
        </g>
      </svg>
      {!locked && (
        <div className="absolute left-2 top-2 w-64 bg-white shadow p-1 z-10">
          <div className="flex">
            <input aria-label="Enter Address or Latitude, Longitude" className="control" placeholder="Enter Address or Latitude, Longitude" value={query}
              onChange={(e) => { setQuery(e.target.value); setOpen(true); }} onKeyDown={(e) => e.key === 'Enter' && search()} />
            <button type="button" className="px-2" aria-label="Clear map search" onClick={() => { setQuery(''); setOpen(false); }}>×</button>
          </div>
          {open && text.length >= 2 && (
            <ul role="listbox" aria-label="Address suggestions" className="max-h-44 overflow-auto">
              {coords && <li role="option" aria-selected="false" className="p-1 cursor-pointer hover:bg-[#dbe7f5]" onClick={search}>Location at {coords.lat}, {coords.lng}</li>}
              {hits.map((x) => <li key={x.pin} role="option" aria-selected="false" className="p-1 cursor-pointer hover:bg-[#dbe7f5]" onClick={() => go(x.lat, x.lng, x)}>{placeText(x)}</li>)}
              {!coords && !hits.length && <li className="p-1 text-[#888]">No Results Found</li>}
            </ul>
          )}
        </div>
      )}
      <div className="absolute -translate-x-1/2 -translate-y-full bg-white shadow rounded p-2 w-52 text-[10px]" style={{ left: `${Math.min(85, Math.max(15, px))}%`, top: `calc(${Math.min(95, Math.max(50, py))}% - 34px)` }} data-testid="map-popup">
        {locked ?? (spot ? `${placeText(spot.place)}, ${spot.lat}, ${spot.lng}` : message)}
        {spot && !locked && <div className="text-center mt-1"><button type="button" className="btn small" onClick={() => { onConfirm(spot); setSpot(null); setMessage('drag the marker to your location'); }}>Confirm</button></div>}
      </div>
      <div className="absolute right-2 bottom-6 flex flex-col gap-0.5">
        <button type="button" aria-label="Zoom in" className="bg-[#7a98bd] text-white w-6 h-6" onClick={() => { setCentre(pin); setZoom((z) => Math.min(12, z * 1.6)); }}>+</button>
        <button type="button" aria-label="Zoom out" className="bg-[#7a98bd] text-white w-6 h-6" onClick={() => { setCentre(pin); setZoom((z) => Math.max(0.6, z / 1.6)); }}>−</button>
      </div>
      <span className="absolute right-1 bottom-0 text-[9px] bg-white/80 px-1">Demo map, sample places only</span>
      {down && (
        <Modal title="Error" tone="error" onClose={() => setDown('')} actions={<button type="button" className="btn" onClick={() => setDown('')}>Close</button>}>
          It seems the maps services are currently unavailable. Please try again later. If the problem persists, please contact the helpdesk. (Error Code: REG-MP-500). Date &amp; Time: {down}.
        </Modal>
      )}
    </div>
  );
}
