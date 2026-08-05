import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const GEOAPIFY_API_KEY = import.meta.env.VITE_GEOAPIFY_API_KEY;

const LocationInput = z.object({
  lat: z.number(),
  lng: z.number(),
});

export const getLocationName = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => LocationInput.parse(d))
  .handler(async ({ data }) => {
    try {
      const res = await fetch(
        `https://api.geoapify.com/v1/geocode/reverse?lat=${data.lat}&lon=${data.lng}&apiKey=${GEOAPIFY_API_KEY}`
      );

      if (!res.ok) {
        return {
          location: "Unknown Location",
        };
      }

      const json = await res.json();

      const result = json.features?.[0]?.properties;

      return {
        location:
          result?.city ||
          result?.town ||
          result?.village ||
          result?.county ||
          result?.state ||
          "Unknown Location",
      };
    } catch (e) {
      console.error(e);

      return {
        location: "Unknown Location",
      };
    }
  });