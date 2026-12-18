// =====================================================================================
//  One config file for every Qlik setting (tip from the Embedding workshop, slide 12).
//  The OAuth client (Qlik Cloud -> Administration -> OAuth -> "Single-page app") must list
//  every address the page runs on:
//     Redirect URLs   : http://localhost:8080/oauth-callback.html
//                       https://<your-vercel-domain>/oauth-callback.html
//     Allowed origins : http://localhost:8080   and   https://<your-vercel-domain>   (no trailing slash)
// =====================================================================================
window.QLIK_CONFIG = {
  host: "https://riv7j440q8yzg3c.eu.qlikcloud.com",
  clientId: "01a1e388892dcaa0f1e781c1e94517c3",
  redirectUri: window.location.origin + "/oauth-callback.html",

  // DI4D_HungerInTheHarvest_ChukwumaVictor
  appId: "8ce58ca8-deb4-462b-a35c-2e9266949c27",

  // Live Qlik objects shown in the "Explore it yourself" section (data-chart="<key>").
  objects: {
    borderMaize:  "92833e02-5529-47cd-a8c2-4eeab8353ddc", // The Border: TZ maize lost vs KE maize imported (line)
    borderMatrix: "aaf0917c-05b0-4dc2-abe5-15b210ee047d", // The Border: trade-corridor matrix (pivot)
    actionLeaks:  "6f9469fb-1002-4b73-abe3-c472ce80b7f6", // Action Plan: dominant leak per country (bar)
    actionMatrix: "af44992d-33ba-4c1e-9eb5-182a83fbf304"  // Action Plan: priority matrix (table)
  },

  theme: "breeze"
};

// Qlik Cloud has no anonymous viewing on this tenant, so live charts always need a sign-in.
// To keep the story readable for everyone, qlik-embed is only loaded after the reader
// clicks "Load the live charts" (remembered for this browser tab, so the OAuth round trip
// lands back on a page that loads them again).
window.loadQlikEmbed = function () {
  const cfg = window.QLIK_CONFIG;
  if (cfg.loaded || window.location.protocol === "file:") return false;
  cfg.loaded = true;
  const s = document.createElement("script");
  s.crossOrigin = "anonymous";
  s.type = "application/javascript";
  s.src = "https://cdn.jsdelivr.net/npm/@qlik/embed-web-components@1/dist/index.min.js";
  s.dataset.host = cfg.host;
  s.dataset.clientId = cfg.clientId;
  s.dataset.redirectUri = cfg.redirectUri;
  s.dataset.autoRedirect = "true";
  s.dataset.accessTokenStorage = "session";
  document.head.appendChild(s);
  return true;
};
