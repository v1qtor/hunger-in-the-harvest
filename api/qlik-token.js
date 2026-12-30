// =====================================================================================
//  Vercel serverless function: GET /api/qlik-token
//  OAuth machine-to-machine (M2M) impersonation, so readers see the live Qlik charts
//  without a Qlik account (Embedding workshop, slide 28: "OAuth impersonation").
//
//  The client secret never reaches the browser: it lives in Vercel environment variables.
//    QLIK_HOST            https://riv7j440q8yzg3c.eu.qlikcloud.com
//    QLIK_M2M_CLIENT_ID   client ID of the "Web" OAuth client with M2M impersonation
//    QLIK_M2M_SECRET      its client secret
//    QLIK_READER_SUBJECT  subject of the view-only reader user to impersonate
//
//  Every token acts as that one reader user, so that user must only have "Can view"
//  on the space that holds the app, and nothing else.
// =====================================================================================
const LOCAL_COPY = "http://localhost:8080";
let cache = { token: null, expires: 0 };

module.exports = async (req, res) => {
  const { QLIK_HOST, QLIK_M2M_CLIENT_ID, QLIK_M2M_SECRET, QLIK_READER_SUBJECT } = process.env;
  res.setHeader("Cache-Control", "no-store");

  if (!QLIK_HOST || !QLIK_M2M_CLIENT_ID || !QLIK_M2M_SECRET || !QLIK_READER_SUBJECT) {
    return res.status(503).json({ error: "Live charts without sign-in are not configured." });
  }

  // Only hand tokens to this site's own pages and to a local copy started with "npm start"
  // (a browser always sends Origin or Referer here). Compare the whole address, not just its start.
  let from = "";
  try { from = new URL(req.headers.origin || req.headers.referer).origin; } catch { /* no valid address */ }
  const host = req.headers["x-forwarded-host"] || req.headers.host;
  res.setHeader("Vary", "Origin");
  if (from === LOCAL_COPY) {
    res.setHeader("Access-Control-Allow-Origin", LOCAL_COPY); // lets the local page read the answer
  } else if (from !== `https://${host}`) {
    return res.status(403).json({ error: "Forbidden" });
  }

  // Reuse a token until five minutes before it expires: fewer calls to Qlik.
  if (cache.token && Date.now() < cache.expires - 5 * 60 * 1000) {
    return res.status(200).json({ accessToken: cache.token, clientId: QLIK_M2M_CLIENT_ID });
  }

  try {
    const r = await fetch(`${QLIK_HOST}/oauth/token`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        client_id: QLIK_M2M_CLIENT_ID,
        client_secret: QLIK_M2M_SECRET,
        grant_type: "urn:qlik:oauth:user-impersonation",
        user_lookup: { field: "subject", value: QLIK_READER_SUBJECT },
        scope: "user_default"
      })
    });
    const body = await r.json().catch(() => ({}));
    if (!r.ok || !body.access_token) {
      console.error("Qlik token request failed", r.status, body.errors || body.error || body);
      const e = (body.errors && body.errors[0]) || {};
      return res.status(502).json({
        error: "Qlik did not issue a token.",
        qlikStatus: r.status,
        qlik: e.title || e.code || body.error_description || body.error || null,
        detail: e.detail || null
      });
    }
    cache = { token: body.access_token, expires: Date.now() + (body.expires_in || 3600) * 1000 };
    return res.status(200).json({ accessToken: cache.token, clientId: QLIK_M2M_CLIENT_ID });
  } catch (e) {
    console.error("Qlik token request error", e);
    return res.status(502).json({ error: "Could not reach Qlik." });
  }
};
