import { MapPin, Maximize2, Navigation } from 'lucide-react';
import { CLINIC_INFO } from '../data/clinic';

export function ClinicMapCard() {
  const { lat, lon } = CLINIC_INFO.coordinates;
  const deltaLon = 0.006;
  const deltaLat = 0.0046;
  const bbox = `${(lon - deltaLon).toFixed(6)},${(lat - deltaLat).toFixed(
    6
  )},${(lon + deltaLon).toFixed(6)},${(lat + deltaLat).toFixed(6)}`;
  const osmEmbedUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${encodeURIComponent(
    bbox
  )}&layer=mapnik&marker=${lat},${lon}`;

  return (
    <div className="clinic-map-widget" aria-label="Interactive map of K.S.K Orthocare Clinic, Avadi">
      <iframe
        title="K.S.K Orthocare Clinic Location Map — Avadi, Chennai"
        src={osmEmbedUrl}
        loading="lazy"
        className="clinic-map-widget__iframe"
        referrerPolicy="no-referrer-when-downgrade"
      />

      <a
        href={CLINIC_INFO.mapsUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="clinic-map-widget__expand"
        aria-label="Open K.S.K Orthocare Clinic in full map view"
        title="Open full map"
      >
        <Maximize2 size={14} aria-hidden="true" />
      </a>

      <div className="clinic-map-widget__overlay-bar">
        <a
          href={CLINIC_INFO.mapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="clinic-map-widget__pin-pill"
          title="View K.S.K Orthocare Clinic pin on Google Maps"
        >
          <MapPin size={14} aria-hidden="true" />
          <span>Open Map | K.S.K Orthocare Clinic</span>
        </a>

        <a
          href={CLINIC_INFO.directionsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="clinic-map-widget__dir-pill"
          title="Get Google Maps Directions to K.S.K Orthocare Clinic"
        >
          <Navigation size={13} aria-hidden="true" />
          <span>Directions</span>
        </a>
      </div>
    </div>
  );
}
