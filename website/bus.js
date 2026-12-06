
import { supabase } from "./supabase.js";

async function loadBusRoutes() {

    const { data: authData, error: authError } =
        await supabase.auth.getUser();

    if (authError || !authData?.user) {
        window.location.replace("login.html");
        return;
    }

    document.getElementById("busContent").hidden = false;

    const container = document.getElementById("busRoutes");
    const message = document.getElementById("busMessage");

    message.textContent = "Loading shuttle routes...";

    const { data, error } = await supabase
        .from("shuttle_routes")
        .select(`
            route_id,
            route_name,
            description,
            start_location,
            end_location,
            is_active
        `)
        .order("route_name", { ascending: true });

    if (error) {
        message.textContent =
            "Unable to load bus routes: " + error.message;
        return;
    }

    container.replaceChildren();

    if (!data || data.length === 0) {
        message.textContent = "No shuttle routes found.";
        return;
    }

    message.textContent = "";

    data.forEach(route => {

        const card = document.createElement("article");
        card.className = "bus-card";

        const title = document.createElement("h3");
        title.textContent = "🚌 " + route.route_name;

        const description = document.createElement("p");
        description.textContent =
            route.description || "Campus shuttle service.";

        const start = document.createElement("p");
        start.textContent =
            "Starting Location: " +
            (route.start_location || "Not specified");

        const end = document.createElement("p");
        end.textContent =
            "Ending Location: " +
            (route.end_location || "Not specified");

        const status = document.createElement("span");

        status.className =
            route.is_active === true
                ? "bus-active"
                : "bus-inactive";

        status.textContent =
            route.is_active === true
                ? "Active Route"
                : route.is_active === false
                    ? "Inactive Route"
                    : "Status Unknown";

        card.append(title, description, start, end, status);

        container.appendChild(card);

    });

}

loadBusRoutes();
