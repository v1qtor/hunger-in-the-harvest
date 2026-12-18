# The Hunger in the Harvest

A data story on where East Africa's food leaks away (in the field, in the store and at the border) for
Ethiopia, Kenya, Tanzania and Uganda, 2000–2024. Business Intelligence project, Thomas More.

**Lead finding:** in 2015–2023 Tanzania lost 7.23 million tonnes of maize after the harvest, while Kenya
imported 7.33 million tonnes. This compares volumes; it does not claim every lost tonne could have reached Kenya.

## How it works

- `index.html` is the story. Its charts are plain SVG drawn by `js/charts.js` from `js/data.js`, so every
  reader sees them without signing in. The numbers were exported from the Qlik Cloud app; source is FAOSTAT.
- The "Explore it yourself" section loads the live Qlik Cloud charts with
  [qlik-embed](https://qlik.dev/embed/qlik-embed/) only when a reader clicks the button. Those need a Qlik
  sign-in. All Qlik settings live in `js/config.js`.
- `oauth-callback.html` finishes the Qlik OAuth sign-in.

## Run locally

```sh
npm start   # http://localhost:8080
```

## Qlik OAuth client

The single-page-app OAuth client in Qlik Cloud must list every address the page runs on:

- Redirect URLs: `http://localhost:8080/oauth-callback.html` and `https://<deployed-domain>/oauth-callback.html`
- Allowed origins: `http://localhost:8080` and `https://<deployed-domain>`
