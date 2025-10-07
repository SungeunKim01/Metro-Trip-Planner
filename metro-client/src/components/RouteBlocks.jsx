// Shows colored block for each station in the computed path
import "./RouteBlocks.css";

//Exports a function component that accepts properties:
// line - like 12,4,5
// stations - array of stations in order 
export default function RouteBlocks({ line, stations }) {
    if (!stations || stations.length === 0) {
        return null;
    }
    // map line to css class that sets --line-color
    const lineClass = `line-${String(line)}`;
    const LINE_NAMES = { 1: "Green Line", 2: "Orange Line", 4: "Yellow Line", 5: "Blue Line" };
    const readableLine = LINE_NAMES[Number(line)] ?? "Unknown Line";

    return (
        //wrap everything in a section with routeBlocks and Line class to control the color for this ection
        //key uses name-line-index to avoid react key collisions if duplicate names occur
        <section className={`routeBlocks ${lineClass}`}>
            
            <h4 className="routeBlocks_title">
                {readableLine} : {stations.length} stations
            </h4>
            
            <div className="routeBlocks_blocks">
                {stations.map((st, i) => (
                <div key={`${st.name}-${st.line}-${i}`} className="routeBlocks_block" title={`Line ${st.line}`}>
                    {st.name}
                </div>
                ))}
            </div>
        </section>
    );
}
