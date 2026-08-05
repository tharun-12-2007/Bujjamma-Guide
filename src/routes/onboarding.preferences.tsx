import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  Loader2,
  Mountain,
  Church,
  UtensilsCrossed,
  Landmark,
  Check,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/onboarding/preferences")({
  head: () => ({
    meta: [{ title: "Your favourites — Bujjamma Guide" }],
  }),
  component: PrefsPage,
});

const OPTIONS = [
  { key: "temple", label: "🛕 Temples", icon: Church },
  { key: "river", label: "🌊 Rivers", icon: Mountain },
  { key: "waterfall", label: "💦 Waterfalls", icon: Mountain },
  { key: "hill", label: "⛰️ Hills", icon: Mountain },
  { key: "forest", label: "🌳 Forests", icon: Mountain },
  { key: "lake", label: "🚣 Lakes", icon: Mountain },
  { key: "beach", label: "🏖️ Beaches", icon: Mountain },
  { key: "museum", label: "🏛️ Museums", icon: Landmark },
  { key: "fort", label: "🏰 Forts", icon: Landmark },
  { key: "food", label: "🍽️ Food", icon: UtensilsCrossed },
  { key: "shopping", label: "🛍️ Shopping", icon: Landmark },
  { key: "park", label: "🌲 Parks", icon: Mountain },
];

function PrefsPage() {
  const { t } = useI18n();
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  const [selected, setSelected] = useState<string[]>([]);
  const [custom, setCustom] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      navigate({ to: "/login" });
    }
  }, [loading, user, navigate]);

  const toggle = (key: string) => {
    setSelected((prev) =>
      prev.includes(key)
        ? prev.filter((item) => item !== key)
        : [...prev, key]
    );
  };

  async function next() {
    if (!user) return;

    setSaving(true);

    const customList = custom
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean)
      .slice(0, 10);

    const favoriteCategories = [...selected, ...customList];

    const { error } = await supabase
      .from("profiles")
      .update({
        favorite_categories: favoriteCategories,
        onboarding_done: true,
      })
      .eq("user_id", user.id);

    setSaving(false);

    if (error) {
      console.error(error);
      alert("Failed to save preferences.");
      return;
    }

    alert("Preferences Updated!");

    navigate({ to: "/home" });
  }

  return (
    <main
      className="min-h-[100svh] px-6 py-10"
      style={{ backgroundImage: "var(--gradient-soft)" }}
    >
      <div className="mx-auto max-w-md">
        <h1 className="text-2xl font-semibold text-foreground">
          {t("favoritePlaces")}
        </h1>

        <p className="mt-1 text-sm text-muted-foreground">
          {t("favoritePlacesHelp")}
        </p>

        <div className="mt-6 grid grid-cols-2 gap-4">
          {OPTIONS.map(({ key, label, icon: Icon }) => {
            const active = selected.includes(key);

            return (
              <button
                key={key}
                type="button"
                onClick={() => toggle(key)}
                className={`relative flex h-36 flex-col items-center justify-center gap-2 rounded-3xl border p-4 text-center transition-all active:scale-95 ${
                  active
                    ? "border-primary bg-primary/10"
                    : "border-border bg-card"
                }`}
              >
                {active && (
                  <span className="absolute right-3 top-3 grid h-6 w-6 place-items-center rounded-full bg-primary text-primary-foreground">
                    <Check className="h-3.5 w-3.5" />
                  </span>
                )}

                <Icon
                  className={`h-9 w-9 ${
                    active ? "text-primary" : "text-muted-foreground"
                  }`}
                />

                <span className="text-sm font-medium">{label}</span>
              </button>
            );
          })}
        </div>

        <label className="mt-6 block">
          <span className="mb-2 block text-sm font-medium">
            {t("customCat")}
          </span>

          <input
            value={custom}
            onChange={(e) => setCustom(e.target.value)}
            placeholder="beaches, lakes, art galleries..."
            className="input-field"
          />
        </label>

        <button
          type="button"
          onClick={next}
          disabled={saving}
          className="mt-10 inline-flex w-full items-center justify-center gap-2 rounded-full px-6 py-4 text-base font-semibold text-primary-foreground disabled:opacity-60"
          style={{
            backgroundImage: "var(--gradient-warm)",
            boxShadow: "var(--shadow-glow)",
          }}
        >
          {saving && <Loader2 className="h-4 w-4 animate-spin" />}
          {t("continue")}
        </button>
      </div>
    </main>
  );
}

export default PrefsPage;