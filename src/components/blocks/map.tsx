import { MapProps } from "@/lib/types";

export function Map({ lat, lng, label, zoom = 15 }: MapProps) {
  // Using OpenStreetMap embed for a free, no-API-key solution
  // For production, Google Maps Embed API or similar is strictly better but requires a key.
  const src = `https://www.openstreetmap.org/export/embed.html?bbox=${lng - 0.01}%2C${lat - 0.01}%2C${lng + 0.01}%2C${lat + 0.01}&amp;layer=mapnik&amp;marker=${lat}%2C${lng}`;

  return (
    <div className="w-full h-96 rounded-lg overflow-hidden shadow-md bg-gray-100 relative">
      <iframe
        width="100%"
        height="100%"
        frameBorder="0"
        scrolling="no"
        marginHeight={0}
        marginWidth={0}
        src={src}
        title={label}
        className="w-full h-full"
      ></iframe>
      <div className="absolute bottom-2 left-2 bg-white/80 px-2 py-1 text-xs rounded">
        <a
          href={`https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=${zoom}/${lat}/${lng}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          View Larger Map
        </a>
      </div>
    </div>
  );
}
