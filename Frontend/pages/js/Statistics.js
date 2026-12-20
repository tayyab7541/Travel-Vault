
import { nav_bar, footer } from "./nav_footer.js";

document.addEventListener("DOMContentLoaded", () => {

    // Use your existing navigation and footer functions
    nav_bar();
    footer();

    loadStatistics();

    async function loadStatistics() {

        try {

            const res = await fetch(
                `http://${window.location.hostname}:80/getcards`,
                {
                    method: "GET",
                    credentials: "include"
                }
            );

            const data = await res.json();

            if (!data.success) {
                window.location.href = "/";
                return;
            }

            const images = data.cards || [];

            // Each unique trip is identified by its name and dates
            const trips = new Map();

            images.forEach(image => {

                const name = image.trip_name?.trim();

                if (!name) return;

                const start = new Date(image.trip_start_date);
                const end = new Date(image.trip_end_date);

                const tripKey =
                    `${name}|${start.getTime()}|${end.getTime()}`;

                if (!trips.has(tripKey)) {
                    trips.set(tripKey, {
                        name: name,
                        startDate: start,
                        endDate: end
                    });
                }

            });

            const uniqueTrips = [...trips.values()];

            // Summary statistics
            const destinations = new Set(
                uniqueTrips.map(trip => trip.name.toLowerCase())
            );

            document.querySelector("#total_trips").textContent =
                uniqueTrips.length;

            document.querySelector("#places_visited").textContent =
                destinations.size;

            document.querySelector("#total_photos").textContent =
                images.length;

            // Calculate trips by year
            const yearCounts = {};

            uniqueTrips.forEach(trip => {

                const year = trip.startDate.getFullYear();

                if (!Number.isNaN(year)) {
                    yearCounts[year] = (yearCounts[year] || 0) + 1;
                }

            });

            const yearData = Object.entries(yearCounts)
                .sort((a, b) => Number(a[0]) - Number(b[0]));

            createChart("#year_chart", yearData);

            // Calculate visits by destination
            const placeCounts = {};

            uniqueTrips.forEach(trip => {

                const place = trip.name;

                placeCounts[place] = (placeCounts[place] || 0) + 1;

            });

            const placeData = Object.entries(placeCounts)
                .sort((a, b) => b[1] - a[1]);

            createChart("#places_chart", placeData);

        }
        catch (error) {
            console.error("Error loading statistics:", error);

            document.querySelector("#year_chart").textContent =
                "Unable to load statistics.";

            document.querySelector("#places_chart").textContent =
                "Unable to load statistics.";
        }

    }

    // Dynamically creates chart rows
    function createChart(selector, chartData) {

        const chart = document.querySelector(selector);

        chart.replaceChildren();

        if (chartData.length === 0) {
            chart.textContent = "No data available.";
            return;
        }

        const maxValue = Math.max(...chartData.map(item => item[1]));

        chartData.forEach(([label, count]) => {

            const row = document.createElement("div");
            row.classList.add("row");

            const name = document.createElement("span");
            name.classList.add("label");
            name.textContent = label;

            const bar = document.createElement("div");
            bar.classList.add("bar");

            // Calculate bar width relative to the highest value
            bar.style.width = `${(count / maxValue) * 100}%`;

            const value = document.createElement("span");
            value.classList.add("value");
            value.textContent = count;

            row.appendChild(name);
            row.appendChild(bar);
            row.appendChild(value);

            chart.appendChild(row);

        });

    }

});
