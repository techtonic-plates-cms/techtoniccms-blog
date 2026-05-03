// src/pages/assets/[...path].ts
import type { APIRoute } from "astro";

export const GET: APIRoute = async ({ params }) => {
  const id = params.path;
  if (!id) return new Response("Missing path", { status: 400 });

  const asset = await fetch(`${import.meta.env.API_URL}assets/${id}`, {
    headers: { Authorization: `X-Api-Key ${import.meta.env.API_KEY}` },
  });

  if (!asset.ok) return new Response(null, { status: asset.status });

  const headers = new Headers();
  const ct = asset.headers.get("Content-Type");
  if (ct) headers.set("Content-Type", ct);

  // Cache in browser/CDN for 1 hour. 
  // 'immutable' is safe here because CMS assets usually have versioned URLs or unique IDs.
  headers.set("Cache-Control", "public, max-age=3600, immutable");

  return new Response(asset.body, { status: 200, headers });
};