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

  // sorted opt this kept duplicates
  const options = [...allStations].sort((a, b) => a.name.localeCompare(b.name));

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
    </div>
  );
}

export default App;
