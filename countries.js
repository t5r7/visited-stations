let subdivisions = {};

// RFC 4180 CSV parser (handles quoted fields, escaped quotes, and CRLF/LF)
function parseCSV(text) {
	const rows = [];
	let row = [];
	let field = "";
	let inQuotes = false;

	for (let i = 0; i < text.length; i++) {
		const ch = text[i];

		if (inQuotes) {
			if (ch === '"') {
				if (text[i + 1] === '"') {
					field += '"';
					i++;
				} else {
					inQuotes = false;
				}
			} else {
				field += ch;
			}
		} else if (ch === '"') {
			inQuotes = true;
		} else if (ch === ",") {
			row.push(field);
			field = "";
		} else if (ch === "\r" || ch === "\n") {
			if (ch === "\r" && text[i + 1] === "\n") i++;
			row.push(field);
			field = "";
			if (row.some(cell => cell.length > 0)) rows.push(row);
			row = [];
		} else {
			field += ch;
		}
	}

	if (field.length > 0 || row.length > 0) {
		row.push(field);
		if (row.some(cell => cell.length > 0)) rows.push(row);
	}

	return rows;
}

async function prepareSubdivisions() {
	const csv = await fetch("IP2LOCATION-ISO3166-2.CSV");
	if (!csv.ok) {
		throw new Error(`Failed to load ISO 3166-2 subdivisions (${csv.status})`);
	}

	const text = await csv.text();
	const rows = parseCSV(text);

	for (let i = 1; i < rows.length; i++) {
		const cols = rows[i];
		if (!cols[0] || !cols[1] || !cols[2]) continue;

		const countryCode = cols[0].trim();
		const subdivision = cols[1].trim();
		const rawCode = cols[2].trim();

		// Territories without ISO 3166-2 subdivisions use "-" (e.g. "HK","Hong Kong","-")
		if (rawCode === "-") {
			subdivisions[countryCode.toLowerCase()] = [countryCode, subdivision];
			continue;
		}

		const subdivisionCode = rawCode.replace(/[^A-Za-z0-9-]/g, "");
		if (!subdivisionCode) continue;

		subdivisions[subdivisionCode.toLowerCase()] = [countryCode, subdivision];
	}
}

function getSub(code) {
	const emptyResponse = {
		found: false,
		country: "",
		subdivision: "",
		subdivisionCode: "",
		flagURL : ""
	};

	if (!code) return emptyResponse;

	code = code.toLowerCase();
	let flagURL = undefined;

	// some hardcoded special cases
	switch (code) {
		case ("gb-sco"):
			code = "gb-sct";
			flagURL = "flags/gb-sct.svg";
			break;
		case ("gb-cym"):
			code = "gb-wls";
			flagURL = "flags/gb-wls.svg";
			break;
		case ("gb-nir"):
			code = "gb-nir";
			flagURL = "flags/gb-nir.svg";
			break;
		case ("gb-eng"):
			code = "gb-eng";
			flagURL = "flags/gb-eng.svg";
			break;
	}

	if (subdivisions[code]) {
		if (!flagURL) flagURL = `flags/${subdivisions[code][0].toLowerCase()}.svg`

		return {
			found: true,
			country: subdivisions[code][0],
			subdivision: subdivisions[code][1],
			subdivisionCode: code,
			flagURL: flagURL
		};
	} else {
		return emptyResponse;
	}
}