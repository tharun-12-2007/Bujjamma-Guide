import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Clock, Navigation } from "lucide-react";
import { z } from "zod";
import { useI18n } from "@/lib/i18n";

const Search = z.object({
  name: z.string().default("Place"),
  lat: z.number(),
  lng: z.number(),
  bestTime: z.string().default("Anytime during opening hours"),
});

export const Route = createFileRoute("/place/$id")({
  validateSearch: (s) => Search.parse(s),
  head: ({ loaderData: _l, params }) => ({
    meta: [{ title: `Place ${params.id} — Bujjamma Guide` }],
  }),
  component: PlaceDetail,
});

function PlaceDetail() {
  const { t } = useI18n();
  const { name, lat, lng, bestTime } = Route.useSearch();
  const mapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;

  return (
    <main className="min-h-[100svh] px-6 py-8" style={{ backgroundImage: "var(--gradient-soft)" }}>
      <div className="mx-auto max-w-md">
        <Link to="/home" className="inline-flex items-center gap-1 text-sm text-muted-foreground">
          <ArrowLeft className="h-4 w-4" /> Back
        </Link>

        <h1 className="mt-4 text-2xl font-semibold text-foreground">{name}</h1>

        <div className="mt-6 rounded-3xl border border-border bg-card p-5 shadow-[var(--shadow-card)]">
          <p className="inline-flex items-center gap-2 text-sm font-semibold text-primary">
            <Clock className="h-4 w-4" /> {t("bestTime")}
          </p>
          <p className="mt-2 text-sm text-foreground">{bestTime}</p>
        </div>

        <a
          href={mapsUrl}
          target="_blank"
          rel="noreferrer"
          className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full px-6 py-4 text-base font-semibold text-primary-foreground active:scale-[0.98] transition-transform"
          style={{ backgroundImage: "var(--gradient-warm)", boxShadow: "var(--shadow-glow)" }}
        >
          <Navigation className="h-5 w-5" />
          {t("getDirections")}
        </a>
      </div>
    </main>
  );
}
