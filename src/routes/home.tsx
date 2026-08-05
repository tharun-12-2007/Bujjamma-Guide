import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  MapPin,
  Star,
  Clock,
  RefreshCw,
  LogOut,
  Sparkles,
  Loader2,
  Navigation,
} from "lucide-react";
import { toast } from "sonner";

import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import {
  getNearbyPlaces,
  getNearbyEvents,
  type Place,
} from "@/lib/places.functions";
import { photoUrl } from "@/lib/place-photo";
import { getLocationName } from "@/lib/location.functions";

export const Route = createFileRoute("/home")({
  head: () => ({
    meta: [{ title: "Places near you — Bujjamma Guide" }],
  }),
  component: HomePage,
});

function HomePage() {
  const { t } = useI18n();
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  const [coords, setCoords] = useState<{
    lat: number;
    lng: number;
  } | null>(null);

  const [geoError, setGeoError] = useState<string | null>(null);

  const [profile, setProfile] = useState<{
    favorite_categories: string[];
    onboarding_done: boolean;
  } | null>(null);

  const lastPlaceRef = useRef<string | null>(null);
  const [locationName, setLocationName] = useState("Detecting location...");

  // ---------------------------
  // AUTH + PROFILE
  // ---------------------------

  useEffect(() => {
    if (authLoading) return;

    if (!user) {
      navigate({ to: "/login" });
      return;
    }

    supabase
      .from("profiles")
      .select("favorite_categories,onboarding_done")
      .eq("user_id", user.id)
      .maybeSingle()
      .then(({ data }) => {
        console.log("PROFILE:", data);

        if (!data) return;

        if (!data.onboarding_done) {
          navigate({
            to: "/onboarding/welcome",
          });
          return;
        }

        setProfile({
          favorite_categories:
            data.favorite_categories || [],
          onboarding_done:
            data.onboarding_done,
        });
      });
  }, [user, authLoading, navigate]);

  // ---------------------------
  // LOCATION
  // ---------------------------

  useEffect(() => {
    if (!navigator.geolocation) {
      setGeoError(
        "Location is not supported on this device."
      );
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        console.log(
          "LIVE LOCATION:",
          pos.coords.latitude,
          pos.coords.longitude
        );

        setCoords({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        });

        setGeoError(null);
      },
      (err) => {
        console.error(err);

        setGeoError(
          "Please allow location permission."
        );
      },
      {
        enableHighAccuracy: true,
        timeout: 20000,
        maximumAge: 0,
      }
    );
  }, []);

  // ---------------------------
  // SERVER FUNCTIONS
  // ---------------------------

  const fetchPlaces =
    useServerFn(getNearbyPlaces);

  const fetchEvents =
    useServerFn(getNearbyEvents);
    const fetchLocationName = useServerFn(getLocationName);

  // ---------------------------
  // PLACES QUERY
  // ---------------------------

  const placesQuery = useQuery({
    queryKey: [
      "places",
      coords?.lat,
      coords?.lng,
      profile?.favorite_categories,
    ],

    enabled: !!coords && !!profile,

    staleTime: 5 * 60 * 1000,

    queryFn: () =>
      fetchPlaces({
        data: {
          lat: coords!.lat,
          lng: coords!.lng,
          categories:
            profile?.favorite_categories || [],
        },
      }),
  });

  // ---------------------------
  // EVENTS QUERY
  // ---------------------------

  const eventsQuery = useQuery({
    queryKey: [
      "events",
      coords?.lat,
      coords?.lng,
    ],

    enabled: !!coords,

    staleTime: 10 * 60 * 1000,

    queryFn: () =>
      fetchEvents({
        data: {
          lat: coords!.lat,
          lng: coords!.lng,
        },
      }),
  });

  // ---------------------------
  // NOTIFICATION
  // ---------------------------

  useEffect(() => {
   const places: Place[] = placesQuery.data?.places ?? [];

    if (!places?.length) return;

    const nearest = places[0];

    if (
      nearest.distanceKm <= 0.4 &&
      lastPlaceRef.current !== nearest.id
    ) {
      lastPlaceRef.current = nearest.id;

      toast(t("newPlaceTitle"), {
        description: nearest.name,
        icon: (
          <Sparkles className="h-4 w-4" />
        ),
      });
    }
  }, [placesQuery.data, t]);
  useEffect(() => {
  if (!coords) return;

  async function loadLocation() {
    const result = await fetchLocationName({
      data: {
       lat: coords!.lat,
lng: coords!.lng,
      },
    });

    setLocationName(result.location);
  }

  loadLocation();
}, [coords]);

  async function logout() {
    await supabase.auth.signOut();

    navigate({
      to: "/",
    });
  }

 const places: Place[] = placesQuery.data?.places ?? [];
 const events: Place[] = eventsQuery.data?.events ?? [];
  return (
    <>
  <main
    className="min-h-[100svh] pb-16"
    style={{ backgroundImage: "var(--gradient-soft)" }}
  >
    <div className="mx-auto max-w-md px-5 pt-8">

      <header className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
            {t("appName")}
          </p>

          <h1 className="mt-1 text-2xl font-semibold leading-tight text-foreground">
            {t("nearbyPlaces")}
          </h1>
<p className="mt-1 inline-flex items-center gap-1 text-sm text-muted-foreground">
  <MapPin className="h-4 w-4" />
  {locationName}
</p>
        </div>

        <div className="flex gap-2">

          <button
            onClick={() => placesQuery.refetch()}
            className="grid h-10 w-10 place-items-center rounded-full bg-card shadow-[var(--shadow-soft)]"
          >
            <RefreshCw
              className={`h-4 w-4 ${
                placesQuery.isFetching ? "animate-spin" : ""
              }`}
            />
          </button>

          <button
            onClick={logout}
            className="grid h-10 w-10 place-items-center rounded-full bg-card shadow-[var(--shadow-soft)]"
          >
            <LogOut className="h-4 w-4" />
          </button>

        </div>
      </header>

      {geoError && (
        <div className="mt-6 rounded-2xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
          {geoError}
        </div>
      )}

      {!coords && !geoError && (
        <div className="mt-12 flex items-center justify-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" />
          Finding your location...
        </div>
      )}

      {coords && placesQuery.isLoading && (
        <div className="mt-12 flex items-center justify-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" />
          {t("loading")}
        </div>
      )}

      {placesQuery.data?.error && (
        <div className="mt-6 rounded-2xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
          {placesQuery.data.error}
        </div>
      )}

      <section className="mt-6 space-y-3">

        {places.map((p) => (
          <PlaceCard
            key={p.id}
            place={p}
          />
        ))}

        {places.length === 0 &&
          placesQuery.isSuccess && (
            <div className="rounded-2xl border border-border bg-card p-6 text-center text-sm text-muted-foreground">
              No places found within 30 km.
              Try refreshing.
            </div>
        )}

      </section>
  )
          {events.length > 0 && (
          <section className="mt-10">
            <h2 className="text-lg font-semibold text-foreground">
              {t("eventsNearby")}
            </h2>

            <div className="mt-3 -mx-5 flex gap-3 overflow-x-auto px-5 pb-2">
              {events.map((e) => (
                <EventCard
                  key={e.id}
                  event={e}
                />
              ))}
            </div>
          </section>
        )}

      </div>
    </main>
  </>
);
}

function PlaceCard({
  place,
}: {
  place: Place;
}) {
  const { t } = useI18n();

  const photo = photoUrl(
    place.photoName,
    800
  );

  return (
    <Link
      to="/place/$id"
      params={{
        id: place.id || "unknown",
      }}
      search={{
        name: place.name,
        lat: place.lat,
        lng: place.lng,
        bestTime: place.bestTime || "",
      }}
      className="block overflow-hidden rounded-3xl border border-border bg-card shadow-[var(--shadow-card)] active:scale-[0.99] transition-transform"
    >
      {photo ? (
        <img
          src={photo}
          alt={place.name}
          loading="lazy"
          className="h-40 w-full object-cover"
        />
      ) : (
        <div
          className="h-40 w-full"
          style={{
            backgroundImage:
              "var(--gradient-warm)",
            opacity: 0.85,
          }}
        />
      )}

      <div className="p-4">

        <div className="flex items-start justify-between gap-3">

          <h3 className="text-base font-semibold leading-tight text-foreground">
            {place.name}
          </h3>

          {place.rating != null && (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-secondary px-2.5 py-1 text-xs font-semibold text-secondary-foreground">
              <Star className="h-3 w-3 fill-primary text-primary" />
              {place.rating.toFixed(1)}
            </span>
          )}

        </div>

        {place.address && (
          <p className="mt-1 line-clamp-1 text-xs text-muted-foreground">
            {place.address}
          </p>
        )}
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">

          <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-1 text-muted-foreground">
            <MapPin className="h-3 w-3" />
            {place.distanceKm} km
          </span>

          {place.openNow != null && (
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 ${
                place.openNow
                  ? "bg-primary/15 text-primary"
                  : "bg-muted text-muted-foreground"
              }`}
            >
              <Clock className="h-3 w-3" />
              {place.openNow
                ? t("openNow")
                : t("closed")}
            </span>
          )}

        </div>

        <p className="mt-3 text-xs italic text-muted-foreground">
          <span className="font-medium not-italic text-foreground">
            {t("bestTime")}:
          </span>{" "}
          {place.bestTime}
        </p>

      </div>
    </Link>
  );
}

function EventCard({
  event,
}: {
  event: Place;
}) {
  return (
    <a
      href={`https://www.google.com/maps/dir/?api=1&destination=${event.lat},${event.lng}`}
      target="_blank"
      rel="noreferrer"
      className="block min-w-[220px] max-w-[220px] rounded-2xl border border-border bg-card p-4 shadow-[var(--shadow-soft)] active:scale-[0.98] transition-transform"
    >
      <div
        className="mb-3 grid h-10 w-10 place-items-center rounded-xl text-primary-foreground"
        style={{
          backgroundImage:
            "var(--gradient-warm)",
        }}
      >
        <Sparkles className="h-5 w-5" />
      </div>

      <h3 className="text-sm font-semibold leading-tight text-foreground">
        {event.name}
      </h3>

      <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
        {event.address}
      </p>

      <p className="mt-2 inline-flex items-center gap-1 text-xs text-primary">
        <Navigation className="h-3 w-3" />
        {event.distanceKm} km
      </p>
    </a>
  );
}