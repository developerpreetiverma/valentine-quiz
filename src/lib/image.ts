// Uploaded photos are packed into the share link, so they must be tiny.
const TARGET_CHARS = 14_000;

export async function compressImage(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas not supported");

  let result = "";
  for (const max of [320, 260, 200, 160]) {
    const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    for (const quality of [0.72, 0.6, 0.48]) {
      result = canvas.toDataURL("image/jpeg", quality);
      if (result.length <= TARGET_CHARS) return result;
    }
  }
  return result;
}
