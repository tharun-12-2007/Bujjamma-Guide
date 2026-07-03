import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Compass, MapPin } from "lucide-react";
import { useEffect } from "react";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Bujjamma Guide — Discover places around you" },
      {
        name: "description",
        content: "A warm guide to hills, temples, food and history within 30 km of you.",
      },
    ],
  }),
  component: Splash,
});

function Splash() {
  const { t } = useI18n();
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && user) navigate({ to: "/home" });
  }, [loading, user, navigate]);

  return (
    <main
      className="relative flex min-h-[100svh] flex-col items-center justify-between px-6 py-12 text-center"
      style={{ backgroundImage: "var(--gradient-soft)" }}
    >
      <div />

      <div className="flex flex-col items-center">
        <div
          className="mb-8 grid h-32 w-32 place-items-center rounded-[2rem] text-primary-foreground"
          style={{ backgroundImage: "var(--gradient-warm)", boxShadow: "var(--shadow-glow)" }}
          aria-hidden="true"
        >
          <Compass className="h-16 w-16" strokeWidth={1.8} />
        </div>
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-primary">
          {t("appName")}
        </p>
        <h1 className="mt-3 max-w-xs text-balance text-3xl font-semibold leading-tight text-foreground">
          {t("tagline")}
        </h1>
        <p className="mt-4 inline-flex items-center gap-1.5 text-sm text-muted-foreground">
          <MapPin className="h-4 w-4" /> {t("radius")}
        </p>
      </div>

      <button
        onClick={() => navigate({ to: "/login" })}
        className="w-full max-w-xs rounded-full px-6 py-4 text-base font-semibold text-primary-foreground active:scale-[0.98] transition-transform"
        style={{ backgroundImage: "var(--gradient-warm)", boxShadow: "var(--shadow-glow)" }}
      >
        {t("loginToApp")}
      </button>
    </main>
  );
}
