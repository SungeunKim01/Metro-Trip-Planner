/* eslint-disable max-len */
/* eslint-disable react/jsx-no-comment-textnodes */
//render one marker per station, show Wikipedia popup on click, and draw a colored polyline for the trip

import { Icon  } from 'leaflet';
import { 
  Marker,
  Popup,
  Polyline
} from 'react-leaflet';

import markerImage from '../assets/marker-icon.png';

const customIcon = new Icon({
  iconUrl: markerImage,
  iconSize: [38, 38],
  iconAnchor: [22, 30]
});

//stm line colors
const LINE_COLORS = {
  1: '#009F4D',
  2: '#F28E1C',
  4: '#FFD300',
  5: '#0072BC',
};


// markers- [{ name, line, coordinates: [lat, lng] }]
//popup - { lat, lng, html } | null
//markerClick - fetch Wikipedia and set \popup
// polylinePositions - Array<[lat, lng]> | null
// line - 1, 2, 4,5 str
export default function MetroMarkers({
  //[{ name, line, coordinates:[lat,lng], _key }]
  markers = [],
  //{lat, lng, title, snippet, pageUrl} | null
  popup = null,
  markerClick = () => {},
  polylinePositions = null,
  line,
}) {
  const color = LINE_COLORS[line] || 'black';

  return (
    <>
      {markers.map((m, i) => {
        const [lat, lng] = m.coordinates;

        // This marker is active if its coordinates match the popup coordinates
        const isActive = Boolean(popup) && popup.lat === lat && popup.lng === lng;

        // title -station name
        //snippet - short description from Wikipedia
        // Wikipedia search api returns small html so strip tags inline
        //link
        const title = isActive && popup?.title ? popup.title : m.name;
        const desc = isActive && popup?.snippet
          //removes html tags from the snippet that the Wikipedia search api returns
          // /g finds all matches
          // <[^>]+> pattern for html tag - <, then one or more char that are not >, then >
          ? String(popup.snippet).replace(/<[^>]+>/g, '')
          // Replacing with "" strips those tags
          : '';
        const link = isActive && popup?.pageUrl ? popup.pageUrl : null;

        return (
          <Marker
            key={`${m.name}-${m.line}-${i}`}
            position={[lat, lng]}
            icon={customIcon}
            eventHandlers={{ click: () => markerClick(m) }}
          >
            <Popup>
              <p>{title}</p>
              {desc && <p>{desc}</p>}
              {link ? 
                <a href={link}>Read more on Wikipedia</a> : 
                !isActive && <p>Line {m.line} - click marker to load Wikipedia</p>
              }
            </Popup>
          </Marker>
        );
      })}
      /* draw line trip path when it has more than two points
        - positions = [[lat,lng], [lat,lng], ...] in the correct order
        - color = stm line color
      */
      {polylinePositions.length >= 2 && 
        <Polyline pathOptions={{color}} positions={polylinePositions}/>
      }
    </>
  );
}