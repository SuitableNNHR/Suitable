
import { supabase } from "./supabase.js";

const hallButtons = document.getElementById("hallButtons");
const hallInfo = document.getElementById("hallInfo");
const menuItems = document.getElementById("menuItems");
const message = document.getElementById("diningMessage");

let halls = [];
let requestId = 0;

function addText(parent, tag, value) {
    const element = document.createElement(tag);
    element.textContent = value;
    parent.appendChild(element);
    return element;
}

async function loadDining() {

    const { data, error } = await supabase.auth.getUser();

    if (error || !data.user) {
        window.location.replace("login.html");
        return;
    }

    document.getElementById("diningContent").hidden = false;

    message.textContent = "Loading dining halls...";

    const { data: diningHalls, error: hallError } = await supabase
        .from("dining_halls")
        .select("dining_hall_id, name, description, opening_time, closing_time, campus")
        .order("dining_hall_id");

    if (hallError) {
        console.error(hallError);
        message.textContent = "Unable to load dining halls: " + hallError.message;
        return;
    }

    halls = diningHalls || [];

    hallButtons.replaceChildren();

    if (halls.length === 0) {
        message.textContent = "No dining halls found.";
        return;
    }

    halls.forEach(hall => {

        const button = document.createElement("button");

        button.textContent = hall.name;
        button.className = "hall-button";

        button.addEventListener("click", () => {
            loadMenu(hall.dining_hall_id);
        });

        hallButtons.appendChild(button);
    });

    await loadMenu(halls[0].dining_hall_id);
}

async function loadMenu(hallId) {

    const currentRequest = ++requestId;

    const hall = halls.find(
        item => item.dining_hall_id === hallId
    );

    if (!hall) return;

    hallInfo.replaceChildren();
    menuItems.replaceChildren();

    hallInfo.className = "dining-info";

    addText(hallInfo, "h2", hall.name);
    addText(hallInfo, "p", hall.description || "");

    addText(hallInfo, "p",
        "Campus: " + (hall.campus || "Not specified")
    );

    addText(hallInfo, "p",
        "Opening: " + (hall.opening_time?.slice(0, 5) || "N/A")
        + " | Closing: " + (hall.closing_time?.slice(0, 5) || "N/A")
    );

    message.textContent = "Loading menu...";

    const { data, error } = await supabase
        .from("menu_items")
        .select("menu_item_id, item_name, description, price, category, is_available, menu_date")
        .eq("dining_hall_id", hallId)
        .order("category");

    if (currentRequest !== requestId) return;

    if (error) {
        console.error(error);
        message.textContent = "Unable to load menu: " + error.message;
        return;
    }

    message.textContent = "";

    if (!data || data.length === 0) {
        addText(menuItems, "p", "No menu items available.");
        return;
    }

    data.forEach(item => {

        const card = document.createElement("div");

        card.className = "menu-card";

        addText(card, "h3", item.item_name);
        addText(card, "p", item.description || "");
        addText(card, "p", item.category || "");

        if (item.menu_date) {
            addText(card, "p", "Menu date: " + item.menu_date);
        }

        if (item.price != null) {
            addText(card, "p", "$" + Number(item.price).toFixed(2));
        }

        const status = addText(
            card,
            "p",
            item.is_available === true ? "Available" :
            item.is_available === false ? "Unavailable" :
            "Availability unknown"
        );

        status.className = item.is_available
            ? "available"
            : "unavailable";

        menuItems.appendChild(card);
    });
}

loadDining();
