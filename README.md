# A2 Metro Trip Planner - Sungeun Kim

Express + React app

Description: 
This is a web app with Express and React that helps a user plan a metro trip on a single STM line. The server loads STM data once on startup and exposes a small REST api. The client renders two dropdowns, a map with station markers, and a list of stations in the path. Also, clicking a marker opens a popup with station info.

## Structure

There are two directories in the __root__ of the project.

* The Express server is in `server/`
* The React app is in `metro-client/
* The server responds to API calls and serves the __built__ React app.

There are 3 package.json files -- see what `scripts` they define.

## Requirements
- Build a Metro Trip Planner web app with STM theme
- First dropdown: all STM stations from Express server
- Second dropdown: stations only from the same line as the chosen start station
- when start and end are selected, server returns all stations in between - this is for single line trip calculatoni
- Maps show stations as markers, and clicking a marker opens popup with station information by using wikipedia api.
- STM GeoJSON and allow duplicates for transfer stations. for example, lionel-groulx
- The server will not start if error is occured, so the server will not available for client.

## Architecture

### Express
- Reads STM GeoJSON once at startup and keeps processed data in memory
- Exposes REST endpoints
- this serves the built React app, the static route
- If file read or parse fails, server does not start

### React
- Renders the dropdown form, trip information, and the map with markers and popup
- Fetch stations and paths from the Express server
- Form for ropdowns (start, end)
- Map for markers and popups
- Information that list of stations returned in the path


## Setup

To install all the dependencies and build the React app run:

```
npm run build
```

## To run the app

### Just the client

```
cd metro-client
npm run dev
```

### Just the server

```
cd server
npm run dev
npm start
```

### Client and Server

```
npm run build
npm start
```

