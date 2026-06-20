import { useEffect, useRef } from "react";
import { useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet-draw/dist/leaflet.draw.css";
import "leaflet-draw";
import type { GeoJSONPolygon } from "@/types/api";

interface DrawControlProps {
  onShapeDrawn: (center: [number, number], geometry: GeoJSONPolygon) => void;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyL = typeof L & Record<string, any>;

export default function DrawControl({ onShapeDrawn }: DrawControlProps) {
  const map = useMap();
  const fgRef = useRef<L.FeatureGroup>(new L.FeatureGroup());
  // Ref pattern: keep callback current without re-mounting the draw control
  const callbackRef = useRef(onShapeDrawn);
  callbackRef.current = onShapeDrawn;

  useEffect(() => {
    const LD = L as AnyL;
    const fg = fgRef.current;
    map.addLayer(fg);

    const drawControl = new LD.Control.Draw({
      edit: { featureGroup: fg, edit: false, remove: false },
      draw: {
        rectangle: { shapeOptions: { color: "#16a34a", weight: 2 } },
        polygon:   { shapeOptions: { color: "#16a34a", weight: 2 } },
        circle: false,
        marker: false,
        polyline: false,
        circlemarker: false,
      },
    });

    map.addControl(drawControl);

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const handleCreated = (e: any) => {
      // Clear drawn shape — caller renders the clean 2 km box from React state
      fg.clearLayers();

      const geojson = e.layer.toGeoJSON() as {
        geometry: { type: string; coordinates: number[][][] };
      };
      const ring = geojson.geometry.coordinates[0];
      const centLat = ring.reduce((s: number, c: number[]) => s + c[1], 0) / ring.length;
      const centLon = ring.reduce((s: number, c: number[]) => s + c[0], 0) / ring.length;

      callbackRef.current(
        [centLat, centLon],
        { type: "Polygon", coordinates: geojson.geometry.coordinates } as GeoJSONPolygon,
      );
    };

    map.on(LD.Draw.Event.CREATED, handleCreated);

    return () => {
      map.off(LD.Draw.Event.CREATED, handleCreated);
      map.removeControl(drawControl);
      map.removeLayer(fg);
    };
  }, [map]);

  return null;
}
