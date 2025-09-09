// app/api/generate-image-stability/route.js
export async function POST(req) {
  try {
    const formIn = await req.formData();
    const file = formIn.get("file");
    const basePrompt =
      formIn.get("prompt") ||
      "semi-realistic cartoon, soft halftone, bold ink outlines, consistent character";

    if (!process.env.STABILITY_API_KEY) {
      return new Response(
        JSON.stringify({ error: "missing_api_key", details: "STABILITY_API_KEY is not set" }),
        { status: 500 }
      );
    }
    if (!file || typeof file === "string") {
      return new Response(JSON.stringify({ error: "no_file" }), { status: 400 });
    }

    const descriptors = [
      "Panel 1 — wide shot, neutral/confident setup, action lines in background",
      "Panel 2 — medium shot, slight stumble/awkward reaction, small speech bubble",
      "Panel 3 — close-up, big facial reaction/punchline, heavier ink/halftone",
    ];
    const VARIANTS = descriptors.map(d => `${basePrompt}. ${d}`);
    const strengths = [0.34, 0.38, 0.36];

    const panels = [];
    for (let i = 0; i < VARIANTS.length; i++) {
      const fd = new FormData();
      fd.append("init_image", file);                   // client sent 1024x1024
      fd.append("init_image_mode", "IMAGE_STRENGTH");
      fd.append("image_strength", String(strengths[i]));
      fd.append("cfg_scale", "7");
      fd.append("samples", "1");
      fd.append("seed", String(1001 + i * 37));
      fd.append("text_prompts[0][text]", VARIANTS[i]);

      const r = await fetch(
        "https://api.stability.ai/v1/generation/stable-diffusion-xl-1024-v1-0/image-to-image",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${process.env.STABILITY_API_KEY}`,
            Accept: "application/json",
          },
          body: fd,
        }
      );

      if (!r.ok) {
        const status = r.status;
        const body = await r.text();
        console.error("Stability error", { status, body });
        return new Response(
          JSON.stringify({ error: "stability_error", status, details: body }),
          { status: 502 }
        );
      }

      const data = await r.json();
      const b64 = data?.artifacts?.[0]?.base64;
      if (!b64) {
        return new Response(
          JSON.stringify({ error: "no_image_returned", details: data }),
          { status: 502 }
        );
      }
      panels.push(`data:image/png;base64,${b64}`);
    }

    return Response.json({ panels, descriptors });
  } catch (err) {
    console.error("server_error", err);
    return new Response(
      JSON.stringify({ error: "server_error", details: String(err) }),
      { status: 500 }
    );
  }
}
