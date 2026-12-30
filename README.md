# The Hunger in the Harvest

A data story on where East Africa's food leaks away (in the field, in the store and at the border) for
Ethiopia, Kenya, Tanzania and Uganda, 2000–2024. Business Intelligence project, Thomas More.

**Lead finding:** in 2015–2023 Tanzania lost 7.23 million tonnes of maize after the harvest, while Kenya
imported 7.33 million tonnes. This compares volumes; it does not claim every lost tonne could have reached Kenya.

## How it works

- `index.html` is the story: five chapters, one chart each. The charts are the ones from the Qlik dashboard,
  shown live with [qlik-embed](https://qlik.dev/embed/qlik-embed/). One country filter works on the whole page,
  and clicking inside a chart filters the others too.
- Readers need no Qlik account: `api/qlik-token.js` uses OAuth machine-to-machine impersonation to get a token
  for a view-only reader user (the client secret stays in Vercel environment variables). Each browser tab gets
  its own Qlik session (`identity`), so readers never see each other's filters.
- If Qlik cannot be reached, `js/app.js` shows pictures of the same charts from `img/` and hides the filter.
- All Qlik settings and chart ids live in `js/config.js`.

## Run locally

```sh
npm start   # http://localhost:8080 (shows the pictures: live charts only work on Vercel)
```

## Why the live charts only work on the website

The live charts work for everyone who opens https://hunger-in-the-harvest.vercel.app, without a Qlik account.
A copy of the page (opened from the zip, or run on localhost) shows pictures of the same charts instead:

1. **The access token comes from the server.** The page asks `/api/qlik-token` for it. That function runs on Vercel,
   where the client secret is stored. A copy has no such function, and the secret is deliberately not in the code or the zip.
2. **Qlik only trusts the website's address.** The OAuth client lists `https://hunger-in-the-harvest.vercel.app` as its
   only allowed origin, so the charts are meant to load only there.

This is a security choice: anyone can read the code, but not reuse the Qlik access on another site.

## Qlik setup

- A **Web** OAuth client with *M2M* and *M2M user impersonation* on, consent method **Trusted**,
  scope `user_default`, allowed origin `https://hunger-in-the-harvest.vercel.app`.
- A reader user with subject `hunger-reader`, with only **Can view** on the shared space
  "Hunger in the Harvest – public" that holds the app.
- The website can only read **public** sheets. The charts come from Hunger, Action Plan, The Store (website copy),
  The Border (website copy) and The Field (website copy). Keep those five public.
- Vercel environment variables: `QLIK_HOST`, `QLIK_M2M_CLIENT_ID`, `QLIK_M2M_SECRET`, `QLIK_READER_SUBJECT`.
