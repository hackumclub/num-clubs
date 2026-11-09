import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const tokenHash = params.get("token_hash");
  const type = params.get("type");
  const code = params.get("code");
  const target = request.nextUrl.clone();
  target.search = "";
  target.hash = "";
  target.pathname = "/sign-in";
  target.searchParams.set("confirmation", "error");

  try {
    const supabase = await createClient();
    let verified = false;
    if (tokenHash && (type === "email" || type === "signup")) {
      const { data, error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type });
      verified = !error && Boolean(data.session);
    } else if (code && !tokenHash) {
      const { data, error } = await supabase.auth.exchangeCodeForSession(code);
      verified = !error && Boolean(data.session);
    }
    if (verified) {
      target.pathname = "/profile";
      target.search = "";
    }
  } catch {
    // Do not expose OTPs, auth codes or provider errors in the URL or logs.
  }
  const response = NextResponse.redirect(target);
  response.headers.set("Cache-Control", "no-store");
  return response;
}
