# The Hunger in the Harvest

**Live website: https://hunger-in-the-harvest.vercel.app**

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

## Run locally with live charts

The quickest way to see the project is the live website: https://hunger-in-the-harvest.vercel.app

To run it on your own computer you need an internet connection and [Node.js](https://nodejs.org) (the LTS version;
npm comes with it). There is nothing else to install, and no Qlik account or password is needed.

1. Unzip the project.
2. Open a terminal in the `HungerInTheHarvest` folder, the one that contains `index.html` and `package.json`.
   On Windows: open the folder in File Explorer, type `cmd` in the address bar and press Enter.
3. Run:

   ```sh
   npm start
   ```

   The first time, npm downloads a small web server (`http-server`), which can take a moment.
4. Open **http://localhost:8080** in your browser. The live charts appear after a few seconds.
5. To stop, press `Ctrl + C` in the terminal.

**How to tell that the charts are live:** a bar with country buttons appears below the menu, and the charts react to it.

| Problem | Solution |
|---|---|
| Pictures instead of live charts | Use exactly `http://localhost:8080`, not `127.0.0.1`, another port or a double-click on `index.html`. Check the internet connection and refresh. |
| `npm` is not recognised | Install Node.js, then open a new terminal. |
| "Running scripts is disabled on this system" | PowerShell blocks npm. Use Command Prompt (`cmd`) as in step 2. |
| "Address already in use" (`EADDRINUSE`) | Another program uses port 8080. Close it and run `npm start` again. |

## Who gets the live charts, and why

Live charts need two things: an access token, and an address that Qlik trusts.

1. **The token comes from the server.** The page asks `/api/qlik-token`, a function on Vercel where the client secret
   is stored. A local copy asks the same function on the published website. The secret is not in the code or the zip.
2. **Two addresses are trusted**, both in the function and in the Qlik OAuth client: the website, and
   `http://localhost:8080` so that this project can be run and assessed locally.

Known trade-off: "localhost" means any computer, so anyone who runs a page on that address can use the same reader.
That is acceptable here because the reader can only view and all data is public FAOSTAT data.

## Qlik setup

- A **Web** OAuth client with *M2M* and *M2M user impersonation* on, consent method **Trusted**,
  scope `user_default`, allowed origins
  `https://hunger-in-the-harvest.vercel.app` and `http://localhost:8080`.
- A reader user with subject `hunger-reader`, with only **Can view** on the shared space
  "Hunger in the Harvest – public" that holds the app.
- The website can only read **public** sheets. The charts come from Hunger, Action Plan, The Store (website copy),
  The Border (website copy) and The Field (website copy). Keep those five public.
- Vercel environment variables: `QLIK_HOST`, `QLIK_M2M_CLIENT_ID`, `QLIK_M2M_SECRET`, `QLIK_READER_SUBJECT`.
