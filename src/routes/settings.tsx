import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { toast } from "sonner";
export const Route = createFileRoute("/settings")({
  component: SettingsPage,
});

const OPTIONS = [
  "nature",
  "waterfalls",
  "rivers",
  "parks",
  "temples",
  "mosques",
  "churches",
  "food",
  "cafes",
  "history",
  "forts",
  "museums",
  "shopping",
  "adventure",
];

function SettingsPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [selected, setSelected] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    supabase
      .from("profiles")
      .select("favorite_categories")
      .eq("user_id", user.id)
      .single()
      .then(({ data }) => {
        setSelected(data?.favorite_categories || []);
        setLoading(false);
      });
  }, [user]);

  function toggle(item: string) {
    if (selected.includes(item)) {
      setSelected(selected.filter((x) => x !== item));
    } else {
      setSelected([...selected, item]);
    }
  }

  async function save() {
    if (!user) return;

    await supabase
      .from("profiles")
      .update({
        favorite_categories: selected,
      })
      .eq("user_id", user.id);

    toast.success("Preferences updated successfully!");

navigate({ to: "/home" });

    
  }

  if (loading) return <p className="p-6">Loading...</p>;

  return (
    <main className="p-6 max-w-xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">
        Favourite Categories
      </h1>

      <div className="grid grid-cols-2 gap-3">

        {OPTIONS.map((item) => (
          <button
            key={item}
            onClick={() => toggle(item)}
            className={`rounded-xl border p-4 ${
              selected.includes(item)
                ? "bg-blue-600 text-white"
                : "bg-white"
            }`}
          >
            {item}
          </button>
        ))}

      </div>

      <button
        onClick={save}
        className="mt-8 w-full rounded-xl bg-green-600 text-white p-4"
      >
        Save Preferences
      </button>
    </main>
  );
}