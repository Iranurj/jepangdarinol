/**
 * Interface penyedia video. Pemanggil (lesson player) tidak bergantung
 * pada provider konkret; provider privat/HLS dapat ditambahkan tanpa
 * mengubah pemanggil.
 */
export interface VideoProvider {
  readonly name: string;
  /** URL embed yang aman untuk iframe, atau null bila ref tidak valid. */
  getEmbedUrl(ref: string): string | null;
}

/** Ekstrak ID video YouTube dari URL penuh / URL pendek / ID mentah. */
export function extractYouTubeId(ref: string): string | null {
  const trimmed = ref.trim();
  if (/^[A-Za-z0-9_-]{11}$/.test(trimmed)) return trimmed;
  try {
    const url = new URL(trimmed);
    if (url.hostname.includes("youtu.be")) {
      const id = url.pathname.slice(1, 12);
      return /^[A-Za-z0-9_-]{11}$/.test(id) ? id : null;
    }
    if (url.hostname.includes("youtube.com")) {
      const v = url.searchParams.get("v");
      if (v && /^[A-Za-z0-9_-]{11}$/.test(v)) return v;
      const parts = url.pathname.split("/").filter(Boolean);
      if (
        (parts[0] === "embed" || parts[0] === "shorts") &&
        parts[1] &&
        /^[A-Za-z0-9_-]{11}$/.test(parts[1])
      ) {
        return parts[1];
      }
    }
  } catch {
    return null;
  }
  return null;
}

export const youTubeProvider: VideoProvider = {
  name: "youtube",
  getEmbedUrl(ref: string): string | null {
    const id = extractYouTubeId(ref);
    return id ? `https://www.youtube-nocookie.com/embed/${id}` : null;
  },
};

/** Provider terdaftar berdasarkan nama di kolom lessons.video_provider. */
export function getVideoProvider(name: string | null): VideoProvider | null {
  switch (name) {
    case "youtube":
      return youTubeProvider;
    default:
      return null;
  }
}
