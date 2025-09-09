"use client";
import { useState } from "react";

export default function UploadCard({ onResult }) {
  const [file, setFile] = useState(null);
  const [style, setStyle] = useState("manga");
  const [seed, setSeed] = useState("");
  const [loading, setLoading] = useState(false);

  const STYLE_PROMPTS = {
    manga:  "manga comic panel, halftone, bold ink, high contrast",
    cartoon:"cartoon cel-shaded, thick line art, bright flat colors, comic tones",
    sketch: "newspaper comic sketch, crosshatching, ink drawing, vintage",
  };

  // Same resize helper you already added
  async function resizeImage(file, W = 1024, H = 1024) {
    const img = await createImageBitmap(file);
    const canvas = document.createElement("canvas");
    canvas.width = W; canvas.height = H;
    const ctx = canvas.getContext("2d");
    const scale = Math.min(W / img.width, H / img.height);
    const w = img.width * scale, h = img.height * scale;
    const dx = (W - w) / 2, dy = (H - h) / 2;
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, W, H);
    ctx.drawImage(img, dx, dy, w, h);
    const blob = await new Promise(r => canvas.toBlob(r, "image/png"));
    return new File([blob], "init.png", { type: "image/png" });
  }

  const handleGenerate = async () => {
    if (!file) return alert("Please select an image first!");
    setLoading(true);
    try {
      // 1) resize client-side to 1024x1024
      const init = await resizeImage(file, 1024, 1024);

      // 2) Stability (img2img) – multipart form
      const form = new FormData();
      form.append("file", init);
      form.append("prompt", STYLE_PROMPTS[style]);

      const imgRes = await fetch("/api/generate-image-stability", { method: "POST", body: form });
      let imgData;
      try {
       const txt = await imgRes.text();
       imgData = JSON.parse(txt);
       if (!imgRes.ok) throw new Error(imgData.details || imgData.error || `HTTP ${imgRes.status}`);
      } catch (e) {
       console.error("Image route raw error:", e, imgData);
       alert(`Image generation failed.\n${(imgData && imgData.details) || e.message}`);
       return;
      }
      if (!imgRes.ok) throw new Error(imgData.error || "image_error");

      // 3) Captions (OpenAI)
      // captions: include descriptors to sync story beats with visuals
      const capRes = await fetch("/api/generate-captions", {
        method: "POST",
        headers: { "Content-Type":"application/json" },
        body: JSON.stringify({
            seed: seed || "hallway confidence that goes hilariously wrong",
            descriptors: imgData.descriptors || []
        }),
      });
      const capData = await capRes.json();
      if (!capRes.ok) throw new Error(capData.error || "caption_error");

      // 4) Send both to parent
      onResult?.({ panels: imgData.panels, captions: capData.captions });
    } catch (e) {
      console.error(e);
      alert("Generation failed. Check console.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto p-6 border-2 border-dashed rounded-xl bg-white shadow-sm">
      <h2 className="text-xl font-bold mb-3 text-center">Upload a Selfie or Image</h2>

      <input type="file" accept="image/*"
             onChange={(e)=>setFile(e.target.files[0])}
             className="mb-3 w-full text-sm text-gray-600" />

      <label className="block text-sm font-semibold mb-1">Style</label>
      <select value={style} onChange={(e)=>setStyle(e.target.value)}
              className="mb-3 w-full px-3 py-2 border rounded-lg text-sm">
        <option value="manga">Manga</option>
        <option value="cartoon">Cartoon</option>
        <option value="sketch">Sketch</option>
      </select>

      <input type="text"
             placeholder="Optional: caption seed (e.g., clumsy cat on stage)"
             value={seed}
             onChange={(e)=>setSeed(e.target.value)}
             className="mb-4 w-full px-3 py-2 border rounded-lg text-sm" />

      <button onClick={handleGenerate} disabled={loading}
              className="w-full bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white font-semibold py-3 px-4 rounded-xl">
        {loading ? "Generating…" : "Generate Comic 🚀"}
      </button>
    </div>
  );
}
