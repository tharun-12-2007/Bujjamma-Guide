import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Volume2, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { useI18n, type Lang } from "@/lib/i18n";

export const Route = createFileRoute("/onboarding/welcome")({
  head: () => ({ meta: [{ title: "Welcome — Bujjamma Guide" }] }),
  component: WelcomePage,
});

function WelcomePage() {
  const { t, lang, setLang } = useI18n();
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!loading && !user) navigate({ to: "/login" });
  }, [loading, user, navigate]);

  // Auto-speak welcome on language change
  useEffect(() => {
    const w = typeof window !== "undefined" ? window : null;
    if (!w?.speechSynthesis) return;
    const u = new SpeechSynthesisUtterance(t("welcomeVoice"));
    u.lang = lang === "te" ? "te-IN" : lang === "hi" ? "hi-IN" : "en-US";
    w.speechSynthesis.cancel();
    w.speechSynthesis.speak(u);
    return () => w.speechSynthesis.cancel();
  }, [lang, t]);

  const speak = () => {
    const w = window;
    if (!w.speechSynthesis) return;
    const u = new SpeechSynthesisUtterance(t("welcomeVoice"));
    u.lang = lang === "te" ? "te-IN" : lang === "hi" ? "hi-IN" : "en-US";
    w.speechSynthesis.cancel();
    w.speechSynthesis.speak(u);
  };

  async function next() {
    if (!user) return;
    setSaving(true);
    await supabase.from("profiles").update({ language: lang }).eq("user_id", user.id);
    setSaving(false);
    navigate({ to: "/onboarding/preferences" });
  }

  const langs: { key: Lang; label: string }[] = [
    { key: "en", label: t("english") },
    { key: "te", label: t("telugu") },
    { key: "hi", label: t("hindi") },
  ];

  return (
    <main className="min-h-[100svh] px-6 py-10" style={{ backgroundImage: "var(--gradient-soft)" }}>
      <div className="mx-auto max-w-md">
        <button
          onClick={speak}
          className="grid h-24 w-24 place-items-center rounded-full text-primary-foreground active:scale-95"
          style={{ backgroundImage: "var(--gradient-warm)", boxShadow: "var(--shadow-glow)" }}
          aria-label="Play welcome voice"
        >
          <Volume2 className="h-10 w-10" />
        </button>
        <h1 className="mt-6 text-2xl font-semibold text-foreground">{t("welcomeVoice")}</h1>
        <p className="mt-2 text-sm text-muted-foreground">Tap the speaker to hear it again.</p>

        <h2 className="mt-10 text-lg font-semibold text-foreground">{t("chooseLanguage")}</h2>
        <div className="mt-3 grid gap-2">
          {langs.map((l) => (
            <button
              key={l.key}
              onClick={() => setLang(l.key)}
              className={`flex items-center justify-between rounded-2xl border px-5 py-4 text-left text-base font-medium transition-colors ${
                lang === l.key
                  ? "border-primary bg-primary/10 text-foreground"
                  : "border-border bg-card text-foreground"
              }`}
            >
              <span>{l.label}</span>
              {lang === l.key && <span className="text-primary">●</span>}
            </button>
          ))}
        </div>

        <button
          onClick={next}
          disabled={saving}
          className="mt-10 inline-flex w-full items-center justify-center gap-2 rounded-full px-6 py-4 text-base font-semibold text-primary-foreground active:scale-[0.98] transition-transform disabled:opacity-60"
          style={{ backgroundImage: "var(--gradient-warm)", boxShadow: "var(--shadow-glow)" }}
        >
          {saving && <Loader2 className="h-4 w-4 animate-spin" />}
          {t("continue")}
        </button>
      </div>
    </main>
  );
}
