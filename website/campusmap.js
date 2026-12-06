
import { supabase } from "./supabase.js";

let buildings = [];
let map;
let markers;

const message = document.getElementById("mapMessage");

function validCoordinates(building) {
    return building.latitude != null &&
           building.longitude != null &&
           Number.isFinite(Number(building.latitude)) &&
           Number.isFinite(Number(building.longitude)) &&
           Math.abs(Number(building.latitude)) <= 90 &&
           Math.abs(Number(building.longitude)) <= 180;
}

async function loadBuildings() {

    const { data: auth, error: authError } =
        await supabase.auth.getUser();

    if (authError || !auth.user) {
        window.location.replace("login.html");
        return;
    }

    map = L.map("campusMap").setView(
        [34.038, -84.583], 15
    );

    L.tileLayer(
        "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
        {
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
            maxZoom: 19
        }
    ).addTo(map);

    markers = L.layerGroup().addTo(map);

    const { data, error } = await supabase
        .from("buildings")
        .select("building_id, building_name, building_code, address, description, latitude, longitude")
        .order("building_name");

    if (error) {
        message.textContent =
            "Unable to load buildings: " + error.message;
        return;
    }

    buildings = data || [];

    displayBuildings(buildings);

    const locations = buildings
        .filter(validCoordinates)
        .map(building => [
            Number(building.latitude),
            Number(building.longitude)
        ]);

    if (locations.length > 0) {
        map.fitBounds(locations, {
            padding: [30, 30],
            maxZoom: 17
        });
    }
}

function displayBuildings(list) {

    const container = document.getElementById("buildingList");

    container.replaceChildren();
    markers.clearLayers();

    message.textContent = list.length
        ? `${list.length} buildings found.`
        : "No buildings found.";

    list.forEach(building => {

        const card = document.createElement("div");
        card.className = "building-card";

        const title = document.createElement("h3");
        title.textContent = building.building_name;

        const code = document.createElement("p");
        code.textContent =
            "Building Code: " + (building.building_code || "N/A");

        const address = document.createElement("p");
        address.textContent = building.address || "";

        const description = document.createElement("p");
        description.textContent = building.description || "";

        card.append(title, code, address, description);

        if (validCoordinates(building)) {

            const location = [
                Number(building.latitude),
                Number(building.longitude)
            ];

            const popup = document.createElement("div");
            popup.textContent = building.building_name;

            const marker = L.marker(location)
                .addTo(markers)
                .bindPopup(popup);

            const button = document.createElement("button");

            button.className = "map-button";
            button.textContent = "View on Map";

            button.addEventListener("click", () => {
                map.setView(location, 17);
                marker.openPopup();

                document.getElementById("campusMap")
                    .scrollIntoView({ behavior: "smooth" });
            });

            card.appendChild(button);

        } else {

            const notice = document.createElement("p");
            notice.textContent = "Map coordinates unavailable.";
            card.appendChild(notice);
        }

        container.appendChild(card);
    });
}

document.getElementById("buildingSearch")
    .addEventListener("input", function () {

        if (!markers) return;

        const search = this.value.toLowerCase().trim();

        const filtered = buildings.filter(building =>
            [
                building.building_name,
                building.building_code,
                building.address
            ].some(value =>
                (value || "").toLowerCase().includes(search)
            )
        );

        displayBuildings(filtered);
    });

loadBuildings().catch(error => {
    message.textContent = "Unable to load map: " + error.message;
});
