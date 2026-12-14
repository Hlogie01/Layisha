/**
 * Supabase settings from the environment. The URL is tidied up because a common
 * copy-paste mistake is to include "/rest/v1/" (Supabase's "RESTful endpoint")
 * or a trailing slash, which makes every request fail with
 * "Invalid path specified in request URL".
 */
export function supabaseEnv() {
  const rawUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  if (!rawUrl || !anonKey) {
    throw new Error(
      "Missing Supabase settings. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY (see .env.example).",
    );
  }
  return { url: normaliseSupabaseUrl(rawUrl), anonKey };
}

export function normaliseSupabaseUrl(raw: string): string {
  let url = raw.trim();
  try {
    // Keep only the origin: https://<project>.supabase.co
    url = new URL(url).origin;
  } catch {
    url = url.replace(/\/(rest|auth|storage|realtime)\/v1\/?.*$/, "").replace(/\/+$/, "");
  }
  return url;
}
