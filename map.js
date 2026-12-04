// get the map going
let map = L.map("map", {
	center: [52.437, -1.649],
	zoom: 6
});

let bounds = L.latLngBounds();
let groups = [];
let markers = [];

// TODO: connecting lines should be an extra layer/overlay thing (hidden by default)
// instead of this button and adding to the map directly
const extraAtts = ` |
by <a href="https://tomr.me">tom</a> &bull;
<a href="https://github.com/t5r7/visited-stations-map">about &amp; source</a><span id="connecting-lines"> &bull;`;

// L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
// 	maxZoom: 19,
// 	attribution: '© OpenStreetMap'
// }).addTo(map);

L.maplibreGL({
	style: 'https://tiles.openfreemap.org/styles/dark',
	attributionControl: {
		customAttribution: `tiles by <a href="https://openfreemap.org/">OpenFreeMap</a> &copy; <a href="https://www.openmaptiles.org/">OpenMapTiles</a> &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>${extraAtts}`
	}
}).addTo(map);