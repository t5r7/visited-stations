async function loadGSheet() {
	const gSheetID = "1RD-5-8crKwORuKXBFUmFvfsBLY_4UsE08_duTvG-218";
	const gSheetUrl = `https://docs.google.com/spreadsheets/d/${gSheetID}/export?format=csv`;
	const statusEl = document.getElementById("station-count");

	try {
		const response = await fetch(gSheetUrl);
		if (!response.ok) {
			throw new Error(`HTTP ${response.status}`);
		}

		const text = await response.text();
		if (!text.trim()) {
			throw new Error("Empty spreadsheet response");
		}

		await parseLines(text);
	} catch (err) {
		console.error("Failed to load station data:", err);
		if (statusEl) {
			statusEl.textContent = "Failed to load station data. Please refresh and try again.";
		}
	}
}

function hideCover() {
	const coverE = document.getElementById("cover");
	const mapE = document.getElementById("map");
	if (!coverE || !mapE) return;

	coverE.style.pointerEvents = "none";
	coverE.style.opacity = 0;
	mapE.classList.remove("blur");

	setTimeout(() => {
		coverE.remove();
	}, 1500);
}

const viewBtn = document.getElementById("view-map-btn");
if (viewBtn) viewBtn.addEventListener("click", hideCover);

loadGSheet();
