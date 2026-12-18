# The Hunger in the Harvest

A data story on where East Africa's food leaks away (in the field, in the store and at the border) for
Ethiopia, Kenya, Tanzania and Uganda, 2000–2024. Business Intelligence project, Thomas More.

**Lead finding:** in 2015–2023 Tanzania lost 7.23 million tonnes of maize after the harvest, while Kenya
imported 7.33 million tonnes. This compares volumes; it does not claim every lost tonne could have reached Kenya.

## How it works

- `index.html` is the story. Its charts are plain SVG drawn by `js/charts.js` from `js/data.js`, so every
  reader sees them without signing in. The numbers were exported from the Qlik Cloud app; source is FAOSTAT.
- The "Explore it yourself" section shows the live Qlik Cloud charts with
  [qlik-embed](https://qlik.dev/embed/qlik-embed/). On Vercel no sign-in is needed:
  `api/qlik-token.js` uses OAuth machine-to-machine impersonation to get a token for a view-only
  reader user (the client secret stays in Vercel environment variables). Each browser tab gets its own
  Qlik session (`identity`), so readers never see each other's filters. Where that endpoint is missing
  (local server), the page falls back to the Qlik sign-in. All Qlik settings live in `js/config.js`.
- `oauth-callback.html` finishes the Qlik sign-in in that fallback mode.

## Run locally

```sh
npm start   # http://localhost:8080
```

## Qlik setup

**No-sign-in mode (Vercel).**
- A **Web** OAuth client with *M2M* and *M2M user impersonation* on, consent method **Trusted**,
  scope `user_default`, allowed origin `https://hunger-in-the-harvest.vercel.app`.
- A reader user with subject `hunger-reader`, with only **Can view** on the shared space
  "Hunger in the Harvest – public" that holds the app.
- The embedded sheets (The Border, Action Plan) are **public** in that space.
- Vercel environment variables: `QLIK_HOST`, `QLIK_M2M_CLIENT_ID`, `QLIK_M2M_SECRET`, `QLIK_READER_SUBJECT`.

**Sign-in fallback (local).** The single-page-app OAuth client lists
`http://localhost:8080/oauth-callback.html` as a redirect URL and `http://localhost:8080` as an allowed origin.
