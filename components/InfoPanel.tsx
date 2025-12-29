import React, { useEffect, useState } from "react";
import { Text } from "react-native";
import { Image } from "expo-image";
import { api } from "@/constants/constants";
import { getAuth } from "@/utils/dataUtils";
import { loginStyles, textStyles, useStyles } from "@/hooks/styles";

async function fetchList(signal?: AbortSignal): Promise<string[]> {
  const res = await fetch(`${api}/emergency/list`, {
    headers: getAuth(),
    signal,
  });

  if (res.status === 404) {
    return [];
  }

  if (!res.ok) throw new Error(`HTTP ${res.status}`);

  const json = await res.json();
  if (Array.isArray(json)) return json as string[];
  return Array.isArray(json.images) ? (json.images as string[]) : [];
}

function urlFor(name: string) {
  return `${api}/emergency/${encodeURIComponent(name)}`;
}

export function InfoPanel() {
  const [names, setNames] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    const controller = new AbortController();

    const load = async () => {
      try {
        setError(null);

        const timeoutId = setTimeout(() => {
          controller.abort();
        }, 8000);

        const freshNames = await fetchList(controller.signal);
        clearTimeout(timeoutId);

        if (!alive) return;

        setNames([...freshNames].sort((a, b) => a.localeCompare(b)));
      } catch (e: any) {
        if (!alive) return;

        console.log("emergency list error:", e);

        if (e?.name !== "AbortError") {
          setError("Unable to load emergency images.");
        }

        setNames([]);
      } finally {
        if (alive) setLoading(false);
      }
    };

    load();

    return () => {
      alive = false;
      controller.abort();
    };
  }, []);

  const S_text = useStyles(textStyles);
  const S_login = useStyles(loginStyles);
  return (
    <>
      <Text style={S_text.label}>Info</Text>

      {!loading && !error && names.length === 0 && (
        <Text style={S_text.label}>No images available.</Text>
      )}

      {!loading && error && <Text style={S_text.label}>Image unavaliable.</Text>}

      {!loading &&
        !error &&
        names.map((name) => (
          <Image
            key={name}
            source={{ uri: urlFor(name), headers: getAuth() as Record<string, string> }}
            style={S_login.img}
            contentFit="contain"
            cachePolicy="memory-disk"
            transition={100}
          />
        ))}
    </>
  );
}
