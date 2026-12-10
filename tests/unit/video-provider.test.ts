import { describe, expect, it } from "vitest";
import {
  extractYouTubeId,
  getVideoProvider,
  youTubeProvider,
} from "@/modules/lessons/video-provider";

describe("extractYouTubeId", () => {
  it("menerima ID mentah 11 karakter", () => {
    expect(extractYouTubeId("dQw4w9WgXcQ")).toBe("dQw4w9WgXcQ");
  });

  it("menerima URL watch, youtu.be, embed, dan shorts", () => {
    expect(extractYouTubeId("https://www.youtube.com/watch?v=dQw4w9WgXcQ")).toBe("dQw4w9WgXcQ");
    expect(extractYouTubeId("https://youtu.be/dQw4w9WgXcQ")).toBe("dQw4w9WgXcQ");
    expect(extractYouTubeId("https://www.youtube.com/embed/dQw4w9WgXcQ")).toBe("dQw4w9WgXcQ");
    expect(extractYouTubeId("https://www.youtube.com/shorts/dQw4w9WgXcQ")).toBe("dQw4w9WgXcQ");
  });

  it("menolak input tidak valid", () => {
    expect(extractYouTubeId("https://example.com/video")).toBeNull();
    expect(extractYouTubeId("bukan url")).toBeNull();
    expect(extractYouTubeId("")).toBeNull();
  });
});

describe("youTubeProvider", () => {
  it("menghasilkan URL embed youtube-nocookie", () => {
    expect(youTubeProvider.getEmbedUrl("dQw4w9WgXcQ")).toBe(
      "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ"
    );
    expect(youTubeProvider.getEmbedUrl("sampah")).toBeNull();
  });

  it("provider tak dikenal → null", () => {
    expect(getVideoProvider("private_hls")).toBeNull();
    expect(getVideoProvider(null)).toBeNull();
    expect(getVideoProvider("youtube")?.name).toBe("youtube");
  });
});
