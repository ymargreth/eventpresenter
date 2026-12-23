// import { QRCodeStyling } from "./index.html";
// import { QRCodeStyling } from "https://unpkg.com/qr-code-styling@1.9.2/lib/qr-code-styling.commmon.js";

const EVENTS_URL = "/feed/events.json";
const SOCIALS_URL = "/feed/socials.json";

let qrOptions;

async function fetchJSON(file) {
	return fetch(`/feed/${file}.json`)
		.then((res) => res.json())
		.catch((err) => {
			console.error(`Failed to load ${file}.json:`, err);
			return [];
		});
}

function displayQR() {
	const text = document.getElementById("qrtext").value;
	if (!text) {
		alert("Please enter text or URL");
		return;
	}
	const canvas = document.getElementById("qrcanvas");
	canvas.innerHTML = "";

	const qrCode = generateQR(text);
	qrCode.append(canvas);
}

function generateQR(query) {
	const options = qrOptions;
	options.data = `https://events.summitgroove.ch/?q=${encodeURIComponent(query)}`;

	return new QRCodeStyling(options);
}

function donwloadQR(query) {
	const qrCode = generateQR(query);
	qrCode.download({ name: `SGC_QR_${query}`, extension: "png" });
}

async function loadQrGenerator() {
	try {
		qrOptions = await fetchJSON("sgc-qr");
		document.title = "QR Code Generator · Event Presenter";
		document.getElementById("title").textContent = "QR Code Generator";
		document.body.querySelector("main").innerHTML = `
					<div class="section-title" style="margin-bottom: 2rem;">GENERATE A QR CODE</div>
					<div id="qrinput"style="margin: auto 2rem; display:block">
					<input id="qrtext" type="text" placeholder="Enter text or URL" />
					<button onclick="displayQR()">Generate QR Code</button>
					</div>
					<div id="qrcanvas" class="qr"></div>
				`;
	} catch (err) {
		console.error("Failed to load QR generator:", err);
	}
}

async function loadOverview() {
	try {
		qrOptions = await fetchJSON("sgc-qr");
		//document.title = "Overview · Event Presenter";
		document.getElementById("title").textContent = "Event Overview";
		const events = await fetchJSON("events");
		console.log("Loaded events:", events);

		// hide the header
		document.getElementById("header")?.classList.add("hidden");

		const container = document.getElementById("events");
		const containerUpcoming = document.getElementById("eventsUpcoming");
		const containerPast = document.getElementById("eventsPast");

		containerUpcoming.innerHTML = "";
		containerPast.innerHTML = "";

		const now = new Date();

		const eventsVisible = events
			.map((e) => ({ ...e, dateObj: new Date(e.date) }))
			.filter((e) => e.visible)
			.sort((a, b) => a.dateObj - b.dateObj);

		console.debug("Visible events:", eventsVisible);

		const eventsUpcoming = eventsVisible.filter((e) => e.dateObj >= now);

		// const eventsPast = eventsVisible.filter((e) => !eventsUpcoming.includes(e) && e.visible);

		if (eventsUpcoming.length === 0) {
			document.getElementById("eventsUpcoming").innerHTML =
				"<div class='event'></br><i>No upcoming events...</i></br></div>";
			// return;
		}

		document.querySelector(".section-title").textContent = "UPCOMING EVENTS";

		eventsVisible.forEach((e) => {
			const location = e.location ? ` @ ${e.location}` : "";
			const page = `/?q=${e.date}`;
			const qrCode = generateQR(e.date);
			const el = document.createElement("div");
			el.className = "event-item";

			el.innerHTML = `
									<div class="event link" style="width: 100%;" onclick="window.open('${page}', '_blank')">
                  	<div class="event-title">${e.name}</div>
                  	<div class="event-meta">${e.date} ·${location}</div>
									</div>
								`;
			if (e.dateObj >= now) {
				containerUpcoming.appendChild(el);
			} else {
				containerPast.insertBefore(el, containerPast.firstChild);
			}
		});
	} catch (err) {
		document.getElementById("events").innerHTML =
			"<div class='message'>Failed to load events</div>";
		console.error("Failed to load events:", err);
	}
}

async function loadUpcomingEvents() {
	try {
		qrOptions = await fetchJSON("sgc-qr");
		const events = await fetchJSON("events");
		console.log("Loaded events:", events);

		const container = document.getElementById("events");
		container.innerHTML = "";

		const now = new Date();

		const upcoming = events
			.map((e) => ({ ...e, dateObj: new Date(e.date) }))
			.filter((e) => e.dateObj >= now && e.visible)
			.sort((a, b) => a.dateObj - b.dateObj);

		const past = events.filter((e) => !upcoming.includes(e) && e.visible);

		if (upcoming.length === 0) {
			container.innerHTML = "<div class='event'>No upcoming events</div>";
			return;
		}

		document.querySelector(".section-title").textContent = "UPCOMING EVENTS";

		upcoming.forEach((e) => {
			const location = e.location ? ` @ ${e.location}` : "";
			const page = `/?q=${e.date}`;
			const qrCode = generateQR(e.date);
			const el = document.createElement("div");
			el.className = "event-item";

			el.innerHTML = `
									<div class="event link" style="width: 100%" onclick="window.open('${page}', '_blank')">
                  	<div class="event-title">${e.name}</div>
                  	<div class="event-meta">${e.date} ·${location}</div>
									</div>
								`;
			container.appendChild(el);
		});
	} catch (err) {
		document.getElementById("events").innerHTML =
			"<div class='message'>Failed to load events</div>";
		console.error("Failed to load events:", err);
	}
}

async function loadSocials() {
	try {
		const socials = await fetchJSON("socials");
		console.log("Loaded socials:", socials);

		const container = document.getElementById("socials");
		container.innerHTML = "";

		socials.forEach((s) => {
			const icon =
				s.icon ?
					`<img src="/icons/${s.icon}" alt="${s.title}" style="width:20px; vertical-align:middle; margin-right: 12px; margin-bottom: 2px;">`
				:	"";

			const el = document.createElement("a");
			el.className = "block link glow";
			el.href = s.link;
			el.target = "_blank";
			el.innerHTML = `${icon}${s.title}`;

			container.appendChild(el);
		});
	} catch (err) {
		document.getElementById("socials").innerHTML =
			"<div class='message'>Failed to load social links</div>";
		console.error("Failed to load social links:", err);
	}
}

async function loadFlyer(shareLink) {
	if (!shareLink) {
		console.debug("No flyer link provided, hiding flyer section");
		document.getElementById("flyer").classList.add("hidden");
		return;
	}
	document.getElementById("flyer").innerHTML = `
		<div class="section-title">FLYER</div>
		<a href="${shareLink}/download" target="_blank" class="block link">Download in HD</a>
		<img src="${shareLink}/preview" alt="Event Flyer" style="width:100%; border-radius: 8px;">
	`;
}

async function loadEvent(dateStr) {
	try {
		const event = await fetchJSON("events").then((events) =>
			events.find((e) => e.date === dateStr)
		);
		const eventDate = new Date(dateStr);
		const past = eventDate < new Date();

		if (!event) {
			console.error(`No Event found for date: ${eventDate.toDateString()}`);
			return;
		}

		if (!event.visible) {
			document.getElementById("links").innerHTML =
				`<div class='message'>Event on ${eventDate.toDateString()} is not visible</div>`;
			return;
		}

		// populate page
		document.title = `${event.name} · Event Presenter`;

		document.getElementById("title").textContent = event.name;

		document.getElementById("subtitle").textContent =
			eventDate.toLocaleDateString(undefined, {
				weekday: "long",
				year: "numeric",
				month: "long",
				day: "numeric"
			});

		document.getElementById("tagline").textContent =
			`${event.location ? `${event.location} · ` : ""}${event.city}`;

		const ticketLink = document.getElementById("ticket-link");
		if (past) {
			document.querySelector(".section-title").classList.add("hidden");
			if (event.links.gallery) {
				ticketLink.href = event.links.gallery || "#";
				ticketLink.textContent = "Photo Gallery";
			} else {
				ticketLink.classList.add("hidden");
			}
		} else {
			ticketLink.href = event.links.ticket || "#";
			ticketLink.textContent = "Get Your Ticket Now!";

			document.querySelector(".section-title").textContent = "MORE INFOS";

			const container = document.getElementById("links");
			container.innerHTML = "";

			for (const [key, link] of Object.entries(event.links)) {
				if (key !== "ticket" && key !== "flyer") {
					const el = document.createElement("a");
					el.className = "block link";
					el.href = link;
					el.target = "_blank";

					el.innerHTML =
						key === "map" ?
							"Open Location in Maps"
						:	key.charAt(0).toUpperCase() + key.slice(1);

					container.appendChild(el);
				}
			}
		}
		loadFlyer(event.links.flyer || false);
	} catch (err) {
		document.getElementById("links").innerHTML =
			`<div class='message'>No Event found for date: ${dateStr}</div>`;

		console.error("Failed to load event links:", err);
	}
}

/* When the user clicks on the button,
toggle between hiding and showing the dropdown content */
function toggleDropdown(date) {
	document.getElementById(`dropdown-content-${date}`).classList.toggle("open");
}

// Close the dropdown menu if the user clicks outside of it
window.onclick = function (event) {
	var openDropdown = document.querySelector(".dropdown-content.open");
	console.debug(openDropdown, event.target);
	if (!openDropdown) {
		console.debug("No open dropdown found", event.target, openDropdown?.id);
		return;
	}
	if (event.target.id.endsWith(openDropdown.id.substring(16))) {
		console.debug(
			"Clicked on open dropdown element",
			event.target,
			openDropdown.id
		);
		if (event.target.tagName === "A") {
			console.debug("Clicked on dropdown link", event.target);
			openModal(event.target.dataset.function, event.target.dataset.event);
		} else {
			return;
		}
	} else {
		console.debug(
			"Clicked outside of open dropdown",
			event.target,
			openDropdown.id
		);
	}
	openDropdown.classList.remove("open");
};

/* Modal functions */

function closeModal() {
	document.getElementById("myModal").classList.remove("open");
}

function openModal(functionName, date) {
	const modal = document.getElementById("myModal");
	document.getElementById("modal-title").textContent =
		`${functionName.charAt(0).toUpperCase() + functionName.slice(1)} Event`;
	modal.classList.add("open");
}
