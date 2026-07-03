import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { MapPin, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/onboarding/location")({
  head: () => ({ meta: [{ title: "Allow location — Bujjamma Guide" }] }),
  component: LocationPage,
});

function LocationPage() {
  const { t } = useI18n();
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!loading && !user) navigate({ to: "/login" });
  }, [loading, user, navigate]);

  async function complete(lat?: number, lng?: number) {
    if (!user) return;
    await supabase
      .from("profiles")
      .update({
        onboarding_done: true,
        ...(lat != null && lng != null ? { last_lat: lat, last_lng: lng } : {}),
      })
      .eq("user_id", user.id);
    navigate({ to: "/home" });
  }

  function request() {
    if (!navigator.geolocation) {
      toast.error("This device does not support location");
      return;
    }
    setBusy(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        await complete(pos.coords.latitude, pos.coords.longitude);
        setBusy(false);
      },
      async () => {
        toast.error("Location permission denied");
        await complete();
        setBusy(false);
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  }

  return (
    <main className="flex min-h-[100svh] flex-col px-6 py-10" style={{ backgroundImage: "var(--gradient-soft)" }}>
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col">
        <div className="flex-1 flex flex-col items-center justify-center text-center">
          <div
            className="grid h-32 w-32 place-items-center rounded-[2rem] text-primary-foreground"
            style={{ backgroundImage: "var(--gradient-warm)", boxShadow: "var(--shadow-glow)" }}
          >
            <MapPin className="h-16 w-16" strokeWidth={1.6} />
          </div>
          <h1 className="mt-8 text-2xl font-semibold text-foreground">{t("locationTitle")}</h1>
          <p className="mt-3 text-sm text-muted-foreground">{t("locationHelp")}</p>
        </div>

        <div className="space-y-3">
          <button
            onClick={request}
            disabled={busy}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full px-6 py-4 text-base font-semibold text-primary-foreground active:scale-[0.98] transition-transform disabled:opacity-60"
            style={{ backgroundImage: "var(--gradient-warm)", boxShadow: "var(--shadow-glow)" }}
          >
            {busy && <Loader2 className="h-4 w-4 animate-spin" />}
            {t("allowLocation")}
          </button>
          <button
            onClick={() => complete()}
            className="block w-full rounded-full px-6 py-3 text-sm font-medium text-muted-foreground"
          >
            {t("skip")}
          </button>
        </div>
      </div>
    </main>
  );
}
