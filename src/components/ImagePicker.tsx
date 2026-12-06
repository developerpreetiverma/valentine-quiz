import { useState } from "react";
import { BUILTIN_IMAGES, imageSrc } from "../lib/quiz";
import { compressImage } from "../lib/image";

type Mode = "builtin" | "link" | "upload";

function modeOf(value: string): Mode {
  if (value.startsWith("data:")) return "upload";
  if (value.startsWith("http")) return "link";
  return "builtin";
}

type Props = { label: string; hint: string; value: string; fallback: string; onChange: (v: string) => void };

export function ImagePicker({ label, hint, value, fallback, onChange }: Props) {
  const [mode, setMode] = useState<Mode>(modeOf(value));
  const [linkDraft, setLinkDraft] = useState(value.startsWith("http") ? value : "");
  const [broken, setBroken] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const src = imageSrc(value);

  function switchMode(next: Mode) {
    setMode(next);
    setError("");
    if (next === "builtin" && !value.startsWith("builtin:")) onChange(fallback);
    if (next === "link" && linkDraft) onChange(linkDraft);
  }

  async function onFile(file: File | undefined) {
    if (!file) return;
    if (!file.type.startsWith("image/")) return setError("That's not an image.");
    setBusy(true);
    setError("");
    try {
      onChange(await compressImage(file));
      setBroken(false);
    } catch {
      setError("Couldn't read that image. Try a JPG or PNG.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="image-picker">
      <div className="field-label">{label}</div>
      <p className="tiny muted">{hint}</p>

      <div className="segmented" role="tablist">
        {(["builtin", "link", "upload"] as Mode[]).map((m) => (
          <button key={m} role="tab" aria-selected={mode === m} className={mode === m ? "on" : ""} onClick={() => switchMode(m)}>
            {m === "builtin" ? "Built-in" : m === "link" ? "Image link" : "Upload"}
          </button>
        ))}
      </div>

      {mode === "builtin" && (
        <div className="builtin-grid">
          {Object.entries(BUILTIN_IMAGES).map(([key, img]) => (
            <button
              key={key}
              className={`builtin ${value === `builtin:${key}` ? "on" : ""}`}
              onClick={() => onChange(`builtin:${key}`)}
              title={img.label}
            >
              <img src={imageSrc(`builtin:${key}`)} alt={img.label} />
            </button>
          ))}
          <button className={`builtin none ${value === "" ? "on" : ""}`} onClick={() => onChange("")}>
            No image
          </button>
        </div>
      )}

      {mode === "link" && (
        <>
          <input
            className="input"
            type="url"
            inputMode="url"
            placeholder="https://… (a direct link to a .jpg, .png or .gif)"
            value={linkDraft}
            onChange={(e) => {
              const v = e.target.value.trim();
              setLinkDraft(v);
              setBroken(false);
              onChange(/^https?:\/\//i.test(v) ? v : "");
            }}
          />
          <p className="tiny muted">
            Tip: GIFs from Giphy or Tenor work great. Right-click the image → “Copy image address”.
          </p>
        </>
      )}

      {mode === "upload" && (
        <>
          <label className="upload-drop">
            <input type="file" accept="image/*" onChange={(e) => onFile(e.target.files?.[0])} />
            {busy ? "Shrinking your photo…" : "Choose a photo"}
          </label>
          <p className="tiny muted">
            Uploaded photos are shrunk and packed into your share link (no server!), so they'll look a bit soft and
            make the link longer. For full quality or GIFs, use an image link.
          </p>
        </>
      )}

      {error && <p className="error tiny">{error}</p>}
      {src && mode !== "builtin" && (
        <div className="preview">
          {broken ? (
            <p className="error tiny">
              Couldn't load this image. Make sure the link opens just the image, not a web page.
            </p>
          ) : (
            <img src={src} alt="Preview" onError={() => setBroken(true)} onLoad={() => setBroken(false)} />
          )}
        </div>
      )}
    </div>
  );
}
