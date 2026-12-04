// get the map going
let map = L.map("map", {
	center: [52.437, -1.649],
	zoom: 6
});

let bounds = L.latLngBounds();
let groups = {};

const extraAtts = ` |
by <a href="https://tomr.me">tom</a> &bull;
<a href="https://github.com/t5r7/visited-stations">about &amp; source</a>`;

L.maplibreGL({
	style: 'https://tiles.openfreemap.org/styles/dark',
	attributionControl: {
		customAttribution: `tiles by <a href="https://openfreemap.org/">OpenFreeMap</a> &copy; <a href="https://www.openmaptiles.org/">OpenMapTiles</a> &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>${extraAtts}`
	}
}).addTo(map);
