export async function POST(req) {
  try {
    const { seed = "", descriptors = [] } = await req.json();

    const plan = descriptors.length
      ? descriptors.map((d, i) => `- Panel ${i+1}: ${d}`).join("\n")
      : `- Panel 1: wide setup\n- Panel 2: escalate/React\n- Panel 3: close-up punchline`;

    const prompt = `
You are a comic writer. Write a cohesive 3-panel mini-story (setup → escalation → punchline).
Each line must align with the shot/expression plan:

${plan}

Context/seed: "${seed}"

Rules:
- Keep captions snappy (max ~120 chars each)
- Use the same character names across panels if introduced
- Panel 2 should reference Panel 1; Panel 3 should land a payoff based on 1 & 2
- Return EXACT JSON: {"captions":["p1","p2","p3"]}
`;

    const r = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [{ role: "user", content: prompt }],
        max_tokens: 220,
        temperature: 0.9
      }),
    });

    if (!r.ok) {
      const text = await r.text();
      return new Response(JSON.stringify({ error: "openai_error", details: text }), { status: 502 });
    }

    const data = await r.json();
    const raw = data?.choices?.[0]?.message?.content ?? "";
    let captions = [];
    try {
      const parsed = JSON.parse(raw);
      captions = Array.isArray(parsed.captions) ? parsed.captions.slice(0,3) : [];
    } catch {
      captions = raw.split(/\r?\n/).map(s=>s.trim()).filter(Boolean).slice(0,3);
    }
    while (captions.length < 3) captions.push("...");

    return Response.json({ captions });
  } catch (err) {
    return new Response(JSON.stringify({ error: "server_error", details: String(err) }), { status: 500 });
  }
}
