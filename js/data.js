// =====================================================================================
//  Numbers behind the static charts. Pulled from the Qlik app
//  (DI4D_HungerInTheHarvest_ChukwumaVictor) on 18 Dec 2026, source FAOSTAT.
//  The live Qlik charts at the bottom of the page use the same model.
// =====================================================================================
window.STORY_DATA = {
  // FAOSTAT Suite of Food Security Indicators: undernourished people, million (3-year averages)
  hunger: {
    years: [2001,2002,2003,2004,2005,2006,2007,2008,2009,2010,2011,2012,2013,2014,2015,2016,2017,2018,2019,2020,2021,2022,2023,2024],
    series: [
      { name: "Ethiopia", color: "#6A4C93", values: [32.1,30.9,30.7,29.7,28.5,26.4,24.4,22.5,21.4,20.9,20.7,19.8,18.1,15.8,14.6,14.5,16.2,18.7,21.7,24.2,25.4,25.9,26.5,26.3] },
      { name: "Kenya",    color: "#1982C4", values: [10.1,10.9,11.6,11.0,10.1,9.6,10.3,10.6,10.1,9.3,8.8,8.7,8.7,8.9,10.0,11.1,12.2,12.4,13.2,15.0,17.8,19.6,20.1,19.7] },
      { name: "Tanzania", color: "#8AC926", values: [11.5,12.1,11.9,12.0,11.2,10.9,10.7,10.7,10.7,10.6,10.4,10.2,10.3,10.6,11.1,11.8,12.7,13.4,14.0,14.4,14.4,14.0,13.4,13.1] },
      { name: "Uganda",   color: "#FF924C", values: [5.2,5.0,4.8,4.9,5.2,5.5,5.8,6.0,6.0,5.9,6.2,7.0,7.8,8.9,11.8,14.1,15.4,15.9,15.1,14.6,12.2,11.5,10.5,10.4] }
    ]
  },

  // FAOSTAT Food Balances: Tanzania maize losses vs Kenya maize imports, tonnes
  maize: {
    years:    [2010,2011,2012,2013,2014,2015,2016,2017,2018,2019,2020,2021,2022,2023],
    tzLost:   [582000,533000,634000,665000,831000,728000,758000,824000,774000,704000,829000,865000,783000,961000],
    keImport: [269000,1468000,1440000,189000,715000,674000,684000,1598000,609000,513000,691000,850000,1116000,594000],
    window:   { from: 2015, to: 2023, tzLost: 7226000, keImport: 7329000 }
  },

  // Loss % of supply and import dependency % per country, 2010–2023 (trade-corridor matrix)
  corridors: {
    countries: ["Ethiopia", "Kenya", "Tanzania", "Uganda"],
    rows: [
      { crop: "Maize",    loss: [4.6, 2.8, 12.2, 4.5],  imp: [0.3, 18.3, 1.1, 0.8] },
      { crop: "Sorghum",  loss: [4.3, 11.0, 11.6, 4.4], imp: [2.8, 41.6, 0.4, 4.2] },
      { crop: "Rice",     loss: [0.7, 0.5, 1.6, 2.2],   imp: [96.8, 87.1, 3.6, 62.7] },
      { crop: "Beans",    loss: [4.7, 14.6, 4.7, 5.0],  imp: [0.2, 13.1, 0.2, 0.9] },
      { crop: "Bananas",  loss: [8.4, 8.4, 21.5, 0.0],  imp: [0.0, 0.0, 0.0, 0.6] },
      { crop: "Tomatoes", loss: [7.7, 7.9, 8.3, 8.5],   imp: [16.4, 4.3, 1.4, 35.7] }
    ]
  },

  // Food Balances 2023: tonnes lost after harvest per crop, all four countries (total 5.71 Mt)
  store: [
    { crop: "Maize",          t: 1678000, tz: 961000 },
    { crop: "Bananas",        t: 1110000, tz: 788000 },
    { crop: "Cassava",        t: 590000,  tz: 502000 },
    { crop: "Potatoes",       t: 382000,  tz: 44000 },
    { crop: "Sweet potatoes", t: 355000,  tz: 146000 },
    { crop: "Wheat",          t: 328000,  tz: 13000 },
    { crop: "Plantains",      t: 325000,  tz: 49000 },
    { crop: "Beans",          t: 316000,  tz: 70000 },
    { crop: "Other 5 crops",  t: 629000,  tz: 199000 }
  ],

  // Fertilizer (nitrogen kg/ha cropland) and maize yield (t/ha): 2000–03 vs 2019–22 averages
  field: [
    { country: "Ethiopia", color: "#6A4C93", n: [6.4, 23.1], y: [1.69, 3.57] },
    { country: "Kenya",    color: "#1982C4", n: [12.8, 20.8], y: [1.57, 1.58] },
    { country: "Tanzania", color: "#8AC926", n: [1.7, 8.1],   y: [1.65, 1.62] },
    { country: "Uganda",   color: "#FF924C", n: [0.5, 0.8],   y: [1.79, 1.89] }
  ],

  // Action Plan: number of crops per country whose biggest leak is the field, the border or the store
  leaks: {
    keys: [
      { key: "field",  label: "Field (low yield)",      color: "#2E8B57" },
      { key: "border", label: "Border (imports)",       color: "#1982C4" },
      { key: "store",  label: "Store (post-harvest loss)", color: "#C98B2B" }
    ],
    rows: [
      { country: "Ethiopia", field: 2, border: 2, store: 7 },
      { country: "Kenya",    field: 2, border: 4, store: 7 },
      { country: "Tanzania", field: 7, border: 2, store: 4 },
      { country: "Uganda",   field: 8, border: 4, store: 1 }
    ]
  }
};
