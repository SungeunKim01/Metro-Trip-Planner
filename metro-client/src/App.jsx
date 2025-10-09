import { useState, useEffect } from 'react';
import './App.css';
import MapExample from './components/MapExample';
import RouteBlocks from './components/RouteBlocks';

// wiring dropdowns and state
function App() {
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

  //load all stations
  useEffect(() => {
    async function loadStations() {
      try {
        const res = await fetch('/stations');

        const data = await res.json();
        setAllStations(data);
        setError('');
      } catch (e) {
        setError('Server unavailable');
        setAllStations([]);
      }
    }
    loadStations();
  }, []);

  // fetch stations on the same line when the start change
  useEffect(() => {
    setEnd("");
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
        setError("");
      } catch (e) {
        setError("E: Cant fetch stations on the same line");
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
        // here also I used encodeURIComponent, not encodeURI bc spaces, &,?, #, =, etc are safely escaped
        const url = `/path?line=${encodeURIComponent(startLineValue)}&start=${encodeURIComponent(start)}&end=${encodeURIComponent(end)}`;
        const res = await fetch(url);
        const data = await res.json();
        setTrip(data);
        setError("");
      } catch (e) {
        setError("e: Cannot load trip for the selected line");
        setTrip([]);
      }
    }
    loadTrip();
  }, [start, end, allStations]);

  // Wikipedia - using normal fetch(url)
  async function fetchWiki(stName) {
    //convert spaces to underscores and append _Station, then encode
    const format = encodeURI(stName.replace(/\s+/g, "_") + "_Station");
    const base = "https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*&list=search&formatversion=2&srsearch=";

    const res = await fetch(base + format);
    const data = await res.json();
    const first = data?.query?.search?.[0];

    if (!first) {
      return { title: stName, snippet: "", pageUrl: null };
    }
    return {
      title: first.title,
      snippet: first.snippet,
      pageUrl: `https://en.wikipedia.org/?curid=${first.pageid}`,
    };
  }

  // sorted opt this kept duplicates
  const options = [...allStations].sort((a, b) => a.name.localeCompare(b.name));
  //derive the start line - pass it to <RouteBlocks/>
  const startLineValue = (allStations.find(s => s.name === start)?.line ?? "");

  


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
        {options.map((s, i) => (
          <option key={`${s.name}-${s.line}-${i}`} value={s.name}>
            {s.name}
          </option>
        ))}
      </select>
      <div>
          <label>End Station </label>
          <select
            id="end"
            value={end}
            onChange={(e) => setEnd(e.target.value)}
            disabled={!start || sameLine.length === 0}>
            <option value="">-- Select End --</option>
            {sameLine.map(({ name, line }, i) => (
              <option key={`${name}-${line}-${i}`} value={name}>
                {name}
              </option>
            ))}
          </select>
      </div>

      <RouteBlocks line={startLineValue} stations={trip}/>

    </div>
  );
}

export default App;
