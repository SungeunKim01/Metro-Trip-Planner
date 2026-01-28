/* eslint-disable camelcase */
/* eslint-disable max-len */
// read STM GeoJSON once then start Express, 

import express from 'express';
import { readFile } from 'node:fs/promises';

const app = express();
const port = 3000;

//array to hold station objects once loaded
let STATIONS = [];
// group stations by metro line in STATIONS_BY_LINE, so easier lookup of stations by line for dropdowns and routing
let STATIONS_BY_LINE = { '1': [], '2': [], '4': [], '5': [] };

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
    const geom = f.geometry;

    //keep features that have no empty stop_url and route_id in 1,2,4,5
    if (!prop.stop_url) {
      continue;
    }
    const line = String(prop?.route_id);
    if (!['1', '2', '4', '5'].includes(line)) {
      continue;
    }

    //get coordinates longitude and latitude from geometry
    const [longitude, latitude] = geom.coordinates;

    // push station object into the tempoarary array
    stations.push({ name: prop.stop_name, line, latitude, longitude });
  }
  const st_by_Line = { '1': [], '2': [], '4': [], '5': [] };
  for (const station of stations) {
    st_by_Line[station.line].push(station);
  }
  //Save stations into global variable
  STATIONS = stations;
  STATIONS_BY_LINE = st_by_Line;
} catch (err) {
  // If file could not be read, log an ere msg
  console.error('fail to load STM data:', err.message);

  // exit so server never start
  process.exit(1);
}
//---------------------

// 1st dropdown shows name of the lilne
function getAllStation() {
  return STATIONS.map(({ name, line, latitude, longitude }) => ({ name, line, coordinates: [latitude, longitude], }));
}
//2nd dropdown shows same line as the select5ed start station
function getStationsOnSameLine(startStName) {
  const start = STATIONS.find(st => st.name === startStName);
  if (!start) {
    return null;
  }
  return STATIONS_BY_LINE[start.line].map(({ name, line, latitude, longitude }) => ({ name, line, coordinates: [latitude, longitude], }));
}

// get trip path, the stations btw start and end on a single line
function getPathOnSameLine(line, startStName, endStName) {
  // getting array of stattion for this line or empty array i line is not found
  const stationsOnLine = STATIONS_BY_LINE[line] || [];
  // Find positions of start&end stations in array
  const startIndex  = stationsOnLine.findIndex(st => st.name === startStName);
  const endIndex = stationsOnLine.findIndex(st => st.name === endStName);
  // return null if either station is not found
  if (startIndex === -1 || endIndex === -1) {
    return null;
  }
  //which index comes 1st and comes later bc user can pick start & end in either direction
  const lowIndex  = Math.min(startIndex, endIndex);
  const highIndex = Math.max(startIndex, endIndex);

  //slice out the stations btw lowIndex and highIndex, +1 to including end stattion
  const path = stationsOnLine.slice(lowIndex, highIndex + 1);

  // Return only name and line for each station
  return path.map(st => ({ name: st.name, line: st.line, coordinates: [st.latitude, st.longitude], }));
}

//---------------------
// api endpoint - 1st dropdown
app.get('/stations', (req, res) => {
  res.json(getAllStation());
});

// api endpoint - 2nd dropdown that list stations on the same line
// I will remove this later but testing with this is working: http://localhost:3000/sameline?start=Station%20Angrignon
app.get('/sameline', (req, res) => {
  const start = req.query.start;
  const result = getStationsOnSameLine(start);
  if (!result) {
    return res.status(404).json({ error: 'Start station not found' });
  }
  res.json(result);
});

// path - station btw start and end (same line)
// I will remove this later but testing with this is working: http://localhost:3000/path?line=1&start=Station%20Angrignon&end=Station%20Verdun
app.get('/path', (req, res) => {
  const { line, start, end } = req.query || {};

  // return error if any of the required values are missing
  if (!line || !start || !end) {
    return res.status(400).json({ error: { code: 400, message: 'line, start, end are required' } });
  }
  // only allow metro lines 1, 2, 4, 5, otherwisse, return error
  if (!['1', '2', '4', '5'].includes(String(line))) {
    return res.status(400).json({ error: { code: 400, message: 'invalid line: should be ethier line 1,2,4, or 5' } });
  }
  //get the path of stations on this line, and return error if either start or end station name is not found on this line
  const result = getPathOnSameLine(String(line), start, end);
  if (!result) {
    return res.status(404).json({ error: { code: 404, message: 'start / end not found on this line' } });
  }
  //return json with line number and the list of stations llike {name, line}
  res.json(result);
});

//---------------------
//build client into ../metro-client/dist and let Express serve it
app.use(express.static('../metro-client/dist'));


//---------------------
// Start the HTTP server
const server = app.listen(port, () => {
  // eslint-disable-next-line no-console
  console.log(`Server listening on http://localhost:${port}`);
});

//for unix - log, stop accepting new connections, nd close the server
// I used this code snippet from Assignment2 that is provided by professor
process.on('SIGTERM', () => {
  // eslint-disable-next-line no-console
  console.debug('SIGTERM signal received: closing HTTP server');
  server.close(() => {
    // eslint-disable-next-line no-console
    console.debug('HTTP server closed');
  });
});

// for window
// I used this code snippet from Assignment2 that is provided by professor, just changed SIGTERM to use SIGINT 
process.on('SIGINT', () => {
  // eslint-disable-next-line no-console
  console.debug('SIGINT signal received: closing HTTP server');
  server.close(() => {
    // eslint-disable-next-line no-console
    console.debug('HTTP server closed');
  });
});
