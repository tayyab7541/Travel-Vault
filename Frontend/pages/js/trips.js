import { nav_bar, footer } from "./nav_footer.js";

// Display common navbar and footer
nav_bar("");
footer("");
 document.querySelector("footer").classList.add("fixed"); //this is to make footer fixed while loading the content 


// 1. Store all destinations fetched from the backend
let trips = [];

const API_BASE = `http://${window.location.hostname}:80`;

// Select HTML elements
const tripContainer = document.getElementById("trips");
const galleryContainer = document.getElementById("galleries");
const searchInput = document.getElementById("trip-search");
const yearSelect = document.getElementById("trip-year");
const sortSelect = document.getElementById("trip-sort");
const summary = document.getElementById("trip-summary");
const noResults = document.getElementById("no-results");

// Helper: Format MongoDB ISO date string nicely
function formatDate(dateString) {
    if (!dateString) return "";
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return "";
    return date.toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });
}

// Helper: Get year from trip_start_date
function getTripYear(trip) {
    if (!trip.trip_start_date) return null;
    const date = new Date(trip.trip_start_date);
    return isNaN(date.getTime()) ? null : date.getFullYear();
}

// Helper: Fetch trips from backend and render
async function loadTrips() {
    try {
        const res = await fetch(`${API_BASE}/getcards`, {
            method: "GET",
            credentials: "include"
        });
        const data = await res.json();

        if (!data.success) {
            window.location.href = "/";
            return;
        }

        trips = data.cards || [];
        if(trips.length!==0)
        {
          document.querySelector("footer").classList.remove("fixed"); //this is to make footer fixed while loading the content 

        }
        // displayGalleries();
        filterTrips();
    } catch (err) {
        console.error("Error fetching trips:", err);
    }
}

// 2. Display destination cards using forEach()
function displayTrips(list) {
    tripContainer.textContent = "";

    list.forEach(function (trip) {
        const card = document.createElement("a");
        card.classList.add("trip-card");
        card.href = "#gallery-" + trip.fileId;

        // Store destination ID in dataset
        card.dataset.fileId = trip.fileId;

        const image = document.createElement("img");
        image.alt = trip.trip_name || "Trip image";

        if (trip.image_url) {
            image.dataset.src = trip.image_url;
            image.classList.add("lazy-image");
        }

        const details = document.createElement("div");
        details.classList.add("trip-details");

        const heading = document.createElement("h2");
        heading.textContent = trip.trip_name;

        const date = document.createElement("p");
        const startText = formatDate(trip.trip_start_date);
        const endText = formatDate(trip.trip_end_date);
        date.textContent = startText && endText
            ? `${startText} – ${endText}`
            : "Trip date not added";

        const photoCount = document.createElement("p");
        photoCount.classList.add("photo-count");
        photoCount.textContent = trip.image_url ? "1 Photo" : "0 Photos";

        details.appendChild(heading);
        details.appendChild(date);
        details.appendChild(photoCount);

        card.appendChild(image);
        card.appendChild(details);

        tripContainer.appendChild(card);
    });

    // Show message if no destination is found
    noResults.hidden = list.length !== 0;

    updateSummary(list);
    loadImages();
}

/*
// 3. Display photo galleries dynamically
function displayGalleries() {
    galleryContainer.textContent = "";

    trips.forEach(function (trip) {
        const section = document.createElement("section");
        section.classList.add("gallery-section");
        section.id = "gallery-" + trip.fileId;

        const heading = document.createElement("h2");
        heading.textContent = trip.trip_name + " Gallery";

        const notes = document.createElement("p");
        notes.classList.add("trip-notes");
        notes.textContent = trip.description || "";

        const backLink = document.createElement("a");
        backLink.href = "#trips";
        backLink.classList.add("back-link");
        backLink.textContent = "← Back to trips";

        const photoGrid = document.createElement("div");
        photoGrid.classList.add("photo-grid");

        if (trip.image_url) {
            const image = document.createElement("img");
            image.dataset.src = trip.image_url;
            image.alt = trip.trip_name + " photo";
            image.classList.add("lazy-image");
            photoGrid.appendChild(image);
        }

        section.appendChild(backLink);
        section.appendChild(heading);
        section.appendChild(notes);
        section.appendChild(photoGrid);

        galleryContainer.appendChild(section);
    });

    loadImages();
}
*/
// 4. Search and filter using filter()
function filterTrips() {
    const searchText = searchInput.value.toLowerCase();
    const selectedYear = yearSelect.value;

    const filteredTrips = trips.filter(function (trip) {
        const nameMatch = (trip.trip_name || "")
            .toLowerCase()
            .includes(searchText);

        const year = getTripYear(trip);
        const yearMatch =
            selectedYear === "" ||
            String(year) === selectedYear;

        return nameMatch && yearMatch;
    });

    sortTrips(filteredTrips);
}

// 5. Sort destinations using sort()
function sortTrips(list) {
    const sortedTrips = [...list];
    const choice = sortSelect.value;

    if (choice === "name-asc") {
        sortedTrips.sort(function (a, b) {
            return (a.trip_name || "").localeCompare(b.trip_name || "");
        });
    } else if (choice === "name-desc") {
        sortedTrips.sort(function (a, b) {
            return (b.trip_name || "").localeCompare(a.trip_name || "");
        });
    } else if (choice === "photos-desc" || choice === "photos-asc") {
        sortedTrips.sort(function (a, b) {
            const countA = a.image_url ? 1 : 0;
            const countB = b.image_url ? 1 : 0;
            if (countA !== countB) {
                return choice === "photos-desc" ? countB - countA : countA - countB;
            }
            return (a.trip_name || "").localeCompare(b.trip_name || "");
        });
    }

    displayTrips(sortedTrips);
}

// 6. Event delegation and find()
tripContainer.addEventListener("click", function (event) {
    const card = event.target.closest(".trip-card");

    if (card) {
        event.preventDefault();
        const fileId = card.dataset.fileId;

        const selectedTrip = trips.find(function (trip) {
            return trip.fileId === fileId;
        });

        if (selectedTrip) {
            const gallery = document.getElementById("gallery-" + selectedTrip.fileId);
            if (gallery) {
                gallery.scrollIntoView({ behavior: "smooth" });
            }
        }
    }
});

// 7. Calculate summary using reduce()
function updateSummary(list) {
    const totalPhotos = list.reduce(function (total, trip) {
        return total + (trip.image_url ? 1 : 0);
    }, 0);

    summary.textContent =
        "Destinations: " + list.length +
        " | Total Photos: " + totalPhotos;
}

// 8. Custom image lazy loading
let frameRequested = false;

function loadImages() {
    if (frameRequested === true) {
        return;
    }

    frameRequested = true;

    requestAnimationFrame(function () {
        const images = document.querySelectorAll("img[data-src]");

        images.forEach(function (image) {
            const position = image.getBoundingClientRect();

            if (position.top < window.innerHeight + 100 &&
                position.bottom > -100) {
                image.src = image.dataset.src;
                image.removeAttribute("data-src");
            }
        });

        frameRequested = false;
    });
}

// Check images when user scrolls or resizes the window
window.addEventListener("scroll", loadImages);
window.addEventListener("resize", loadImages);

// 9. Search, filter and sorting events
searchInput.addEventListener("input", filterTrips);
yearSelect.addEventListener("change", filterTrips);
sortSelect.addEventListener("change", filterTrips);

// Reset search and filters
document.getElementById("reset-filters").addEventListener("click", function () {
    searchInput.value = "";
    yearSelect.value = "";
    sortSelect.value = "name-asc";
    filterTrips();
});

// 10. Add a new trip
document.getElementById("add-trip-form").addEventListener("submit", async (event) => {
    event.preventDefault();

    const name = document.getElementById("trip-name").value.trim();
    const start = document.getElementById("start-date").value;
    const end = document.getElementById("end-date").value;
    const notes = document.getElementById("new-trip-notes").value;
    const file = document.querySelector("#image").files[0];

    if (!file || name === "" || start === "" || end === "") {
        alert("Please fill in all required fields.");
        return;
    }

    if (end < start) {
        alert("End date cannot be before start date.");
        return;
    }

    const formData = new FormData();
    formData.append("trip_name", name);
    formData.append("trip_start_date", start);
    formData.append("trip_end_date", end);
    formData.append("description", notes);
    formData.append("image", file);

    try {
        const response = await fetch(`${API_BASE}/addTrip`, {
            method: "POST",
            credentials: "include",
            body: formData
        });

        const data = await response.json();

        if (data.success) {
            console.log("file uploaded");
            document.getElementById("add-trip-form").reset();
            await loadTrips(); // Refresh cards and galleries with the new trip
        } else {
            console.log("File not uploaded:", data.message);
            alert(data.message || "File not uploaded");
        }
    } catch (e) {
        console.log("Error:", e);
    }
});

// 11. Load trips when the page opens
loadTrips();