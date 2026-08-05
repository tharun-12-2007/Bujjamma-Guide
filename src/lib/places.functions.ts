import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const GEOAPIFY_API_KEY = import.meta.env.VITE_GEOAPIFY_API_KEY;

const NearbyInput = z.object({
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  categories: z.array(z.string()).default([]),
});

const EventsInput = z.object({
  lat: z.number(),
  lng: z.number(),
});

export type Place = {
  id: string;
  name: string;
  address?: string;
  lat: number;
  lng: number;
  distanceKm: number;
  rating?: number;
  primaryType?: string;
  photoName?: string;
  bestTime?: string;
  openNow?: boolean;
};

function haversineKm(
  a: { lat: number; lng: number },
  b: { lat: number; lng: number }
) {
  const R = 6371;

  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;

  const x =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((a.lat * Math.PI) / 180) *
      Math.cos((b.lat * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);

  return 2 * R * Math.asin(Math.sqrt(x));
}

export const getNearbyPlaces = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => NearbyInput.parse(d))
  .handler(async ({ data }) => {
    try {
      const categoryMap: Record<string, string> = {
        temple: "religion",
        river: "natural",
        waterfall: "natural",
        hill: "natural",
        forest: "natural",
        lake: "natural",
        beach: "natural",
        museum: "entertainment.museum",
        fort: "heritage",
        food: "catering.restaurant",
        shopping: "commercial",
        park: "leisure.park",
      };

      const categories =
        data.categories
          .map((c) => categoryMap[c])
          .filter(Boolean)
          .join(",") || "tourism";

      console.log("=== REQUEST SENT TO GEOAPIFY ===");
console.log("Latitude:", data.lat);
console.log("Longitude:", data.lng);
console.log("Selected Categories:", data.categories);
      console.log("Selected Categories:", data.categories);
      console.log("Geoapify Categories:", categories);

      const res = await fetch(
        `https://api.geoapify.com/v2/places?categories=${categories}&filter=circle:${data.lng},${data.lat},30000&limit=20&apiKey=${GEOAPIFY_API_KEY}`
      );

      if (!res.ok) {
        return {
          places: [],
          error: `Geoapify Error (${res.status})`,
        };
      }

      const json = await res.json();
      console.log(json);

      const places: Place[] = (json.features || []).map((p: any) => {
        const lat = p.geometry.coordinates[1];
        const lng = p.geometry.coordinates[0];

        const distanceKm = haversineKm(
          {
            lat: data.lat,
            lng: data.lng,
          },
          {
            lat,
            lng,
          }
        );

        return {
          id: String(
            p.properties.place_id ??
              p.properties.datasource?.raw_id ??
              Math.random()
          ),
          name: p.properties.name || "Unknown Place",
          address: p.properties.formatted || "",
          lat,
          lng,
          distanceKm: Math.round(distanceKm * 10) / 10,
          rating: undefined,
          primaryType: (p.properties.categories || []).join(", "),
          photoName: "",
          bestTime: "Morning",
          openNow: true,
        };
      });

      places.sort((a, b) => a.distanceKm - b.distanceKm);

      return {
        places,
        error: null,
      };
    } catch (err) {
      console.error(err);

      return {
        places: [],
        error: "Failed to fetch places",
      };
    }
  });

export const getNearbyEvents = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => EventsInput.parse(d))
  .handler(async () => {
    return {
      events: [],
      error: null,
    };
  });