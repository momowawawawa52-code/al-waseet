(() => {
  "use strict";
  const SUPABASE_URL = "https://zdjkjixxgsgzcxoyepss.supabase.co";
  const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_ld_ZfDSV9zSmOwuETSRQ3A_yQo5-Nxv";
  const ENDPOINT = SUPABASE_URL + "/functions/v1/kom-opportunity-assistant";

  async function review(category, fields) {
    if (window.KOM_PREVIEW_MODE) throw new Error("preview_mode");
    const authClient = window.KOM_SUPABASE_AUTH_CLIENT || window.KOM_AUTH;
    if (!authClient?.auth?.getSession) throw new Error("auth_client_unavailable");
    const { data, error } = await authClient.auth.getSession();
    const token = data?.session?.access_token;
    if (error || !token) throw new Error("sign_in_required");

    const response = await fetch(ENDPOINT, {
      method: "POST",
      headers: {
        "apikey": SUPABASE_PUBLISHABLE_KEY,
        "Authorization": "Bearer " + token,
        "Content-Type": "application/json"
      },
      cache: "no-store",
      body: JSON.stringify({ category, fields })
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(payload.error || "assistant_request_failed");
    return payload;
  }

  window.KOM_ASSISTANT_API = Object.freeze({ review });
})();