const iconSize = 18;

function escapeHTML(str) {
	if (!str) return "";
	return String(str)
		.replace(/&/g, "&amp;")
		.replace(/</g, "&lt;")
		.replace(/>/g, "&gt;")
		.replace(/"/g, "&quot;")
		.replace(/'/g, "&#39;");
}

async function parseLines(text) {
	await prepareSubdivisions();

	const rows = parseCSV(text);
	let stationCount = 0;

	for (let i = 1; i < rows.length; i++) {
		const cols = rows[i];

		const lat = Number.parseFloat(cols[0]);
		const lon = Number.parseFloat(cols[1]);
		const country = (cols[2] || "").trim();
		const name = (cols[3] || "").trim();
		const crs = (cols[4] || "").trim();
		const type = (cols[5] || "").trim();
		const brand = (cols[6] || "").trim();
		const firstVisitDate = (cols[7] || "").trim();
		const englishName = (cols[8] || "").trim();

		if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
			console.warn(`Skipping row ${i + 1} (${name || "unnamed"}): invalid coordinates`);
			continue;
		}

		const sub = getSub(country);
		const countryCode = sub.country;
		const subdivision = sub.subdivision;
		const flagURL = sub.flagURL;

		const groupKey = type || "Other";
		if (!groups[groupKey]) groups[groupKey] = new L.LayerGroup().addTo(map);

		const relativeDate = getRelativeDate(firstVisitDate);
		const formattedDate = formatDate(firstVisitDate);
		const visitedHTML = firstVisitDate
			? `<span class="popup-visited">
				first visited<br>
				${escapeHTML(relativeDate ? `${relativeDate}, ${formattedDate}` : formattedDate)}
			</span>`
			: "";

		const locationHTML = sub.found
			? `<div class="popup-location"><span title="${escapeHTML(countryCode)}" class="popup-location-flag" style="background-image: url('${encodeURI(flagURL)}')"></span> <span class="popup-location-name">${escapeHTML(subdivision)}</span></div>`
			: "";

		const marker = L.marker(
			[lat, lon],
			{ icon: getIcon(groupKey, brand), title: name }
		).bindPopup(`
			<b class="popup-name">${escapeHTML(name)}<span class="popup-crs">${escapeHTML(crs)}</span></b>
			${englishName ? `<i class="popup-english-name">${escapeHTML(englishName)}</i>` : ""}
			${locationHTML}
			<div class="popup-brand"><span class="popup-brand-icon ${clean(brand)}"></span> <span class="popup-brand-name">${escapeHTML(brand)}</span></div>
			<span class="popup-type ${clean(groupKey)}">${escapeHTML(groupKey)}</span>
			${visitedHTML}
		`);

		groups[groupKey].addLayer(marker);
		bounds.extend([lat, lon]);
		stationCount++;
	}

	const countEl = document.getElementById("station-count");
	if (countEl) countEl.textContent = `${stationCount.toLocaleString()} stations loaded`;

	L.control.layers(null, groups).addTo(map);

	if (bounds.isValid()) {
		map.fitBounds(bounds, { animate: true, duration: 5, easeLinearity: 0.5, padding: [50, 50] });
	}
}

function getIcon(type, brand) {
	return L.divIcon({
		className: `station ${clean(type)} ${clean(brand)}`,
		iconSize: [iconSize, iconSize],
		iconAnchor: [iconSize / 2, iconSize / 2],
		popupAnchor: [0, 0],
	});
}

function getRelativeDate(date) {
	if (!date) return false;
	if (date.includes("pre")) return "pre-2023";

	const today = new Date();
	const dateObj = new Date(date);
	if (isNaN(dateObj.getTime())) return false;

	const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
	const startOfDate = new Date(dateObj.getFullYear(), dateObj.getMonth(), dateObj.getDate());
	const diffDays = Math.floor((startOfToday - startOfDate) / (1000 * 60 * 60 * 24));

	if (diffDays <= 0) return "today";

	let years = startOfToday.getFullYear() - startOfDate.getFullYear();
	let months = startOfToday.getMonth() - startOfDate.getMonth();
	if (startOfToday.getDate() < startOfDate.getDate()) months--;
	if (months < 0) {
		years--;
		months += 12;
	}

	if (years > 0) {
		return `${years} year${years === 1 ? "" : "s"} ago`;
	} else if (months > 0) {
		return `${months} month${months === 1 ? "" : "s"} ago`;
	} else {
		return `${diffDays} day${diffDays === 1 ? "" : "s"} ago`;
	}
}

function formatDate(inputDate) {
	if (!inputDate) return "";
	if (inputDate.includes("pre")) return "before the spreadsheet";

	const date = new Date(inputDate);
	if (isNaN(date.getTime())) return inputDate;

	const weekdayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
	const monthNames = [
		"Jan", "Feb", "Mar",
		"Apr", "May", "Jun",
		"Jul", "Aug", "Sep",
		"Oct", "Nov", "Dec"
	];

	return `${weekdayNames[date.getDay()]}, ${date.getDate()} ${monthNames[date.getMonth()]} ${date.getFullYear()}`;
}

function clean(string) {
	if (!string) return "";
	return string.toLowerCase().replace(/[^a-z0-9]/g, "-");
}
