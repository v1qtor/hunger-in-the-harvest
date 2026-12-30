// =====================================================================================
//  One config file for every Qlik setting (tip from the Embedding workshop, slide 12).
//  The charts come straight from the dashboard. The website can only read PUBLIC sheets, so
//  they are taken from the public sheets in the app: Hunger, Action Plan, and the public
//  "(website copy)" of The Store, The Border and The Field.
// =====================================================================================
window.QLIK_CONFIG = {
  host: "https://riv7j440q8yzg3c.eu.qlikcloud.com",

  // DI4D_HungerInTheHarvest_ChukwumaVictor
  appId: "8ce58ca8-deb4-462b-a35c-2e9266949c27",

  // One chart per chapter (data-chart="<key>" in index.html)
  objects: {
    hunger: "56576de2-d87b-4f8e-93de-0f934294c141", // Hunger: undernourished people per country
    store:  "704881ee-4036-4341-9480-c79b707a1bf5", // The Store: where the tonnes are lost (treemap)
    maize:  "dc8df525-08bb-4dbb-bfba-e49bdf4b75dd", // The Border: maize lost in Tanzania vs imported by Kenya
    field:  "6f6aaee5-acad-4ff7-b8d7-9074d0f652de", // The Field: does more nitrogen mean more maize? (scatter)
    leaks:  "6f9469fb-1002-4b73-abe3-c472ce80b7f6"  // Action Plan: which leak dominates, per country
  },

  theme: "breeze"
};

// /api/qlik-token (Vercel function, OAuth M2M impersonation) hands out a token for a view-only
// reader user, so readers need no Qlik account. A copy on localhost has no such function, so it asks
// the published website.
const TOKEN_URL = (location.hostname === "localhost" ? "https://hunger-in-the-harvest.vercel.app" : "") + "/api/qlik-token";
window.getQlikToken = async function () {
  const r = await fetch(TOKEN_URL, { cache: "no-store" });
  if (!r.ok) throw new Error("token " + r.status);
  const body = await r.json();
  window.QLIK_CONFIG.oauthClientId = body.clientId;
  return body.accessToken;
};

// Loads qlik-embed. Rejects when there is no token (e.g. on a local server) or no script.
window.loadQlikEmbed = async function () {
  const cfg = window.QLIK_CONFIG;
  await window.getQlikToken();
  await new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.crossOrigin = "anonymous";
    s.type = "application/javascript";
    s.src = "https://cdn.jsdelivr.net/npm/@qlik/embed-web-components@1/dist/index.min.js";
    s.dataset.host = cfg.host;
    s.dataset.authType = "Oauth2";
    s.dataset.clientId = cfg.oauthClientId;
    s.dataset.getAccessToken = "getQlikToken";
    s.onload = resolve;
    s.onerror = () => reject(new Error("qlik-embed did not load"));
    document.head.appendChild(s);
  });
};
