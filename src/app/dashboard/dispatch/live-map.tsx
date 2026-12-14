"use client";

import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { useEffect, useRef } from "react";

export interface MapStop {
  id: string;
  reference: string;
  name: string;
  lat: number;
  lng: number;
  status: string;
  colour: string; // driver colour, or grey when unassigned
}

export interface MapDriver {
  id: string;
  name: string;
  colour: string;
  lat: number;
  lng: number;
  fresh: boolean; // updated in the last 10 minutes
  route: [number, number][]; // remaining stops in order
}

const JOHANNESBURG: [number, number] = [-26.2, 28.05];

const STATUS_FILL: Record<string, string> = {
  delivered: "#1F7A6D",
  failed: "#C8372D",
};

function escape(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

/** OpenStreetMap with stops, drivers and their remaining routes. */
export default function LiveMap({ stops, drivers }: { stops: MapStop[]; drivers: MapDriver[] }) {
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);
  const layer = useRef<L.LayerGroup | null>(null);
  const fitted = useRef(false);

  useEffect(() => {
    if (!el.current || map.current) return;
    map.current = L.map(el.current, { zoomControl: false, attributionControl: true, scrollWheelZoom: false }).setView(
      JOHANNESBURG,
      10,
    );
    L.control.zoom({ position: "bottomright" }).addTo(map.current);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(map.current);
    layer.current = L.layerGroup().addTo(map.current);
    return () => {
      map.current?.remove();
      map.current = null;
    };
  }, []);

  useEffect(() => {
    const m = map.current;
    const g = layer.current;
    if (!m || !g) return;
    g.clearLayers();
    const bounds: [number, number][] = [];

    for (const d of drivers) {
      if (d.route.length) {
        L.polyline([[d.lat, d.lng], ...d.route], {
          color: d.colour,
          weight: 4,
          opacity: 0.9,
          dashArray: "8 10",
          className: "route-line",
        }).addTo(g);
      }
    }

    for (const s of stops) {
      const fill = STATUS_FILL[s.status] ?? s.colour;
      L.circleMarker([s.lat, s.lng], {
        radius: 7,
        color: "#ffffff",
        weight: 2.5,
        fillColor: fill,
        fillOpacity: 1,
      })
        .bindTooltip(`<strong>${escape(s.reference)}</strong> · ${escape(s.name)}`, { direction: "top", offset: [0, -6] })
        .addTo(g);
      bounds.push([s.lat, s.lng]);
    }

    for (const d of drivers) {
      const initial = escape(d.name.slice(0, 1).toUpperCase());
      const icon = L.divIcon({
        className: "",
        iconSize: [34, 34],
        iconAnchor: [17, 17],
        html: `<div class="driver-pin" style="--c:${d.colour}">${d.fresh ? '<span class="driver-ping"></span>' : ""}<span class="driver-dot">${initial}</span></div>`,
      });
      L.marker([d.lat, d.lng], { icon, zIndexOffset: 1000 })
        .bindTooltip(`<strong>${escape(d.name)}</strong>${d.fresh ? "" : " · last seen a while ago"}`, {
          direction: "top",
          offset: [0, -16],
        })
        .addTo(g);
      bounds.push([d.lat, d.lng]);
    }

    if (!fitted.current && bounds.length) {
      m.fitBounds(L.latLngBounds(bounds).pad(0.2), { maxZoom: 14 });
      fitted.current = true;
    }
  }, [stops, drivers]);

  return <div ref={el} className="h-full w-full" role="region" aria-label="Map of drivers and stops" />;
}
