// read STM GeoJSON once then start Express, 

import express from 'express';
import { readFile } from 'node:fs/promises';

const app = express();
const port = 3000;

//array to hold station objects once loaded
let STATIONS = [];

try {
  // rad the STM GeoJSON file asynchronously
  const raw = await readFile('./data/stm_arrets_sig.geojson', 'utf-8');
  //Parse the raw JSON string into a js object
  const geo = JSON.parse(raw);

  //temp array to collect station entries
  const stations = [];

  // iterate each features in geojson 
  for (const f of geo.features) {
    //contains stop_name, stop_url, route_id
    const prop = f.properties;
    //contains coordinates
    const geo = f.geometry;

    //keep features that have no empty stop_url
    if (!prop.stop_url) {
      continue;
    }
    if (!['1', '2', '4', '5'].includes(String(prop.route_id))) {
      continue;
    }

    //get coordinates longitude and latitude from geometry
    const [longitude, latitude] = geo.coordinates;

    // push station object into the tempoarary array
    stations.push({ name: prop.stop_name, line: prop.route_id, latitude, longitude });
  }
  //Save stations into global variable
  STATIONS = stations;

  // confirmation msg for now to check the file was loaded
  console.log(`${STATIONS.length} STM stations are Loaded`);
} catch (err) {
  // If file could not be read, log an ere msg
  console.error('fail to load STM data:', err.message);

  // exit so server never start
  process.exit(1);
}

// GET /api/health endpoint that returns JSON obj that confirms how many stattions are loaded
app.get('/', (req, res) => {
  res.json({ stationsLoaded: STATIONS.length });
});


app.listen(port, () => {
  console.log(`Example app app listening at http://localhost:${port}`);
});
