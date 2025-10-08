import { useState, useEffect } from 'react';
import './App.css';
import MapExample from './components/MapExample';

// wiring dropdowns and state
function App() {
  // 1st dropdown
  const [allStations, setAllStations] = useState([]);
  //2nddropdown
  const [sameLine, setSameLine] = useState([]);
  //Path results - [{name,line}]
  const [trip, setTrip] = useState([]);
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const [error, setError] = useState('');


  return (
    <div className="App">
      <MapExample />
    </div>
  );
}

export default App;
