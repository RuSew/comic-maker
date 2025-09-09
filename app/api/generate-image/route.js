export async function POST(req) {
  try {
    const { imageUrl, prompt, strength = 0.85 } = await req.json();
    if (!imageUrl) return new Response(JSON.stringify({ error: "missing_imageUrl" }), { status: 400 });

    const r = await fetch("https://api.aimlapi.com/v1/images/generations", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.AIMLAPI_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "flux/dev/image-to-image",
        image_url: imageUrl,
        prompt,
        strength,          // how strongly to follow the prompt vs. original
        num_inference_steps: 28,
        guidance_scale: 7,
      }),
    });

    if (!r.ok) {
      const text = await r.text();
      return new Response(JSON.stringify({ error: "flux_error", details: text }), { status: 502 });
    }

    const data = await r.json();
    // AIML API returns an images[] with urls
    const url = data?.images?.[0]?.url;
    if (!url) return new Response(JSON.stringify({ error: "no_image_returned", details: data }), { status: 502 });

    // For MVP we’ll produce 3 panels by calling once and reusing (fast & cheap).
    // Later, call 3 times with slight prompt variants for variety.
    return Response.json({ panels: [url, url, url] });
  } catch (err) {
    return new Response(JSON.stringify({ error: "server_error", details: String(err) }), { status: 500 });
  }
}
