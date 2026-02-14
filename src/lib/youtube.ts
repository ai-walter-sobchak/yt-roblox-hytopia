export function extractYouTubeVideoId(inputUrl: string): string {
  const url = new URL(inputUrl);
  // youtu.be/<id>
  if (url.hostname === "youtu.be") {
    const id = url.pathname.split("/").filter(Boolean)[0];
    if (!id) throw new Error("Invalid youtu.be URL");
    return id;
  }

  // youtube.com/watch?v=<id>
  const v = url.searchParams.get("v");
  if (v) return v;

  // shorts
  const parts = url.pathname.split("/").filter(Boolean);
  const shortsIdx = parts.indexOf("shorts");
  if (shortsIdx >= 0 && parts[shortsIdx + 1]) return parts[shortsIdx + 1];

  throw new Error("Unsupported YouTube URL format");
}
