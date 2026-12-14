"use client";

import dynamic from "next/dynamic";
import { Skeleton } from "@/components/ui";
import type { MapDriver, MapStop } from "./live-map";

// Leaflet needs the browser, so the map loads on the client only.
const LiveMap = dynamic(() => import("./live-map"), {
  ssr: false,
  loading: () => <Skeleton className="h-full w-full rounded-none" />,
});

export function MapLoader(props: { stops: MapStop[]; drivers: MapDriver[] }) {
  return <LiveMap {...props} />;
}
