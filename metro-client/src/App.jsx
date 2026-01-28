import { useState, useEffect } from 'react';
import './App.css';
import MapExample from './components/MapExample';
import RouteBlocks from './components/RouteBlocks';

// wiring dropdowns and state
function App() {
  //Set it dynamically in React
  useEffect(() => {
    document.title = 'Metro Trip Planner';
  }, []);

  // 1st dropdown
  const [allStations, setAllStations] = useState([]);

  // these data depend on the user selection 
  //2nddropdown - [{name,line}]
  const [sameLine, setSameLine] = useState([]);
  //Path results - the ordred [{name,line}]
  const [trip, setTrip] = useState([]);

  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');

  //wiki popup - {lat, lng, title, snippet, pageUrl} | null
  const [popup, setPopup] = useState(null);

  const [error, setError] = useState('');

  //derive the start line - pass it to <RouteBlocks/>
  const startLineValue = allStations.find(s => s.name === start)?.line ?? '';

  //load all stations
  useEffect(() => {
    async function loadStations() {
      try {
        const res = await fetch('/stations');

        const data = await res.json();
        setAllStations(data);
        setError('');
      } catch {
        setError('Server unavailable');
        setAllStations([]);
      }
    }
    loadStations();
  }, []);

  // fetch stations on the same line when the start change
  useEffect(() => {
    setEnd('');
    setTrip([]);
    setPopup(null);

    if (!start) {
      setSameLine([]);
      return;
    }

    async function loadSameLine() {
      try {
        //I used encodeURIComponent, not encodeURI bc spaces, &, ?, #, =, etc are safely escaped
        const res = await fetch(`/sameline?start=${encodeURIComponent(start)}`);
        const data = await res.json();
        setSameLine(data);
        setError('');
      } catch {
        setError('E: Cant fetch stations on the same line');
        setSameLine([]);
      }
    }
    loadSameLine();
  }, [start]);

  // Fetch the ordered path when start and end are chosen by use
  useEffect(() => {
    if (!start || !end) {
      setTrip([]);
      return;
    }

    async function loadTrip() {
      try {
        // trim so => '1' | '2' | '4' | '5'
        const lineParam = String(startLineValue || '').trim();
        if (!lineParam) {
          setError('e: Missing line for selected start');
          setTrip([]);
          return;
        }
        // here also I used encodeURIComponent, not encodeURI bc spaces,
        //  &,?, #, =, etc are safely escaped
        const url =
        '/path?line=' + encodeURIComponent(lineParam) +
        '&start=' + encodeURIComponent(start) +
        '&end=' + encodeURIComponent(end);

        const res = await fetch(url);

        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          setError('e: ' + (err?.message || 'Cannot load trip'));
          setTrip([]);
          return;
        }

        const data = await res.json();

        if (!Array.isArray(data)) {
          setError('e: trip response is not a list');
          setTrip([]);
          return;
        }

        setTrip(data);
        setError('');
      } catch {
        setError('e: Cannot load trip for the selected line');
        setTrip([]);
      }
    }
    loadTrip();
  }, [start, end, startLineValue]);

  // Wikipedia - using normal fetch(url)
  async function fetchWiki(stName) {
    //convert spaces to underscores and append _Station, then encode
    const format = encodeURI(stName.replace(/\s+/g, '_') + '_Station');
    const base = 'https://en.wikipedia.org/w/api.php' +
                  '?action=query&format=json&origin=*&list=search&formatversion=2&srsearch=';

    const res = await fetch(base + format);
    const data = await res.json();
    const first = data?.query?.search?.[0];

    if (!first) {
      return { title: stName, snippet: '', pageUrl: null };
    }
    return {
      title: first.title,
      snippet: first.snippet,
      pageUrl: `https://en.wikipedia.org/?curid=${first.pageid}`,
    };
  }
  //thi is called by MetroMarkers when a marker is clicked
  async function markerClick(station) {
    const [lat, lng] = station.coordinates;
    try {
      const wiki = await fetchWiki(station.name);
      setPopup({ lat, lng, ...wiki });
    } catch {
      setPopup({ lat, lng, title: station.name, snippet: '', pageUrl: null });
    }
  }


  // sorted opt this kept duplicates
  const options = [...allStations].sort((a, b) => a.name.localeCompare(b.name));

  //markers - one per station in the ordered trip, thsi uses coordinates from /path
  const markers = trip.
    filter(t => Array.isArray(t.coordinates) && t.coordinates.length === 2).
    map((t, i) => ({
      name: t.name,
      line: t.line,
      coordinates: [Number(t.coordinates[0]), Number(t.coordinates[1])],
      _key: `${t.name}-${t.line}-${i}`,
    }));

  
  //Polyline points from the ordered trip - also this use coordinates already provided by /path
  const polylinePositions = trip.
    map(t => Array.isArray(t.coordinates) ? 
      [Number(t.coordinates[0]), Number(t.coordinates[1])] 
      : null).
    filter(Boolean);


  return (
    <div>
      <h1>Metro Trip Planner</h1>
      <p>{error}</p>
      <h3>Select Start and End Stations</h3>

      <label>Start Station&nbsp;</label>
      <select
        id="start"
        value={start}
        onChange={(e) => setStart(e.target.value)}
        disabled={allStations.length === 0}>
        <option value="">-- Select Start --</option>
        {options.map((s, i) => 
          <option key={`${s.name}-${s.line}-${i}`} value={s.name}>
            {s.name}
          </option>
        )}
      </select>
      <div>
        <label>End Station </label>
        <select
          id="end"
          value={end}
          onChange={(e) => setEnd(e.target.value)}
          disabled={!start || sameLine.length === 0}>
          <option value="">-- Select End --</option>
          {sameLine.map(({ name, line }, i) => 
            <option key={`${name}-${line}-${i}`} value={name}>
              {name}
            </option>
          )}
        </select>
      </div>

      <RouteBlocks line={startLineValue} stations={trip}/>

      <MapExample
        markers={markers}
        popup={popup}
        markerClick={markerClick}
        polylinePositions={polylinePositions}
        line={startLineValue} />
    </div>
  );
}

export default App;
