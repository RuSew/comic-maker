export async function POST(req) {
  try {
    const form = await req.formData();
    const file = form.get("file");
    if (!file || typeof file === "string") {
      return new Response(JSON.stringify({ error: "no_file" }), { status: 400 });
    }

    // Build a multipart form for Cloudinary unsigned upload
    const uploadForm = new FormData();
    uploadForm.append("file", file);
    uploadForm.append("upload_preset", process.env.CLOUDINARY_UNSIGNED_PRESET);

    const res = await fetch(
      `https://api.cloudinary.com/v1_1/${process.env.CLOUDINARY_CLOUD_NAME}/image/upload`,
      { method: "POST", body: uploadForm }
    );
    const data = await res.json();
    if (!res.ok) {
      return new Response(JSON.stringify({ error: "cloudinary_error", details: data }), { status: 502 });
    }

    return Response.json({ url: data.secure_url });
  } catch (err) {
    return new Response(JSON.stringify({ error: "server_error", details: String(err) }), { status: 500 });
  }
}
