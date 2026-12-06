
import { supabase } from "./supabase.js";

let events = [];
let rsvpEventIds = new Set();
let dbUserId = null;

let savedOnly =
    new URLSearchParams(window.location.search).get("saved") === "1";

const message = document.getElementById("activityMessage");
const container = document.getElementById("activityList");
const searchInput = document.getElementById("activitySearch");

async function loadActivities() {

    const { data: auth, error: authError } =
        await supabase.auth.getUser();

    if (authError || !auth.user) {
        window.location.replace("login.html");
        return;
    }

    const { data: eventData, error: eventError } =
        await supabase
            .from("events")
            .select(`
                event_id,
                event_name,
                description,
                event_date,
                event_time,
                location,
                organization_id,
                organizations(name)
            `)
            .order("event_date", { ascending: true });

    if (eventError) {
        message.textContent =
            "Unable to load activities: " + eventError.message;
        return;
    }

    events = eventData || [];

    const { data: userRow, error: userError } =
        await supabase
            .from("users")
            .select("user_id")
            .eq("email", auth.user.email)
            .maybeSingle();

    if (userError || !userRow) {
        displayActivities();

        message.textContent =
            "Activities loaded, but your student profile is unavailable. RSVPs are disabled.";

        return;
    }

    const { data: rsvpRows, error: rsvpError } =
        await supabase
            .from("rsvps")
            .select("event_id")
            .eq("user_id", userRow.user_id)
            .eq("status", "Going");

    if (rsvpError) {
        displayActivities();

        message.textContent =
            "Unable to load RSVPs: " + rsvpError.message;

        return;
    }

    dbUserId = userRow.user_id;

    rsvpEventIds = new Set(
        (rsvpRows || []).map(row => row.event_id)
    );

    displayActivities();
}

function displayActivities() {

    container.replaceChildren();

    const query = searchInput.value.toLowerCase().trim();

    const filteredEvents = events.filter(event => {

        const nameMatch =
            (event.event_name || "").toLowerCase().includes(query);

        const orgMatch =
            (event.organizations?.name || "")
                .toLowerCase().includes(query);

        const savedMatch =
            !savedOnly || rsvpEventIds.has(event.event_id);

        return (nameMatch || orgMatch) && savedMatch;
    });

    document.getElementById("allEvents")
        .classList.toggle("active-filter", !savedOnly);

    document.getElementById("savedEvents")
        .classList.toggle("active-filter", savedOnly);

    message.textContent = filteredEvents.length
        ? `${filteredEvents.length} activities found.`
        : "No activities found.";

    filteredEvents.forEach(event => {

        const card = document.createElement("article");
        card.className = "activity-card";

        const title = document.createElement("h3");
        title.textContent = event.event_name;

        const organization = document.createElement("p");
        organization.className = "activity-org";
        organization.textContent =
            event.organizations?.name || "";

        const date = document.createElement("p");
        date.textContent =
            "📅 " + (event.event_date || "Date unavailable") +
            (event.event_time
                ? " at " + event.event_time.slice(0, 5)
                : "");

        const location = document.createElement("p");
        location.textContent =
            "📍 " + (event.location || "Location unavailable");

        const description = document.createElement("p");
        description.textContent = event.description || "";

        const button = document.createElement("button");
        button.className = "rsvp-button";

        const isSaved = rsvpEventIds.has(event.event_id);

        button.textContent = isSaved
            ? "♥ Cancel RSVP"
            : "♡ RSVP";

        button.disabled = dbUserId === null;

        button.addEventListener("click", async () => {

            button.disabled = true;

            try {
                await toggleRsvp(event.event_id);
            } catch (error) {
                message.textContent =
                    "Unable to update RSVP: " + error.message;
            } finally {
                button.disabled = dbUserId === null;
            }
        });

      const detailsButton = document.createElement("a");

detailsButton.className = "view-event-button";

detailsButton.textContent = "View Details";

detailsButton.href =
    "activity-details.html?id=" +
    encodeURIComponent(event.event_id);

const actions = document.createElement("div");

actions.className = "event-actions";

actions.append(detailsButton, button);

card.append(
    title,
    organization,
    date,
    location,
    description,
    actions
);

        container.appendChild(card);
    });
}

async function toggleRsvp(eventId) {

    if (dbUserId === null) return;

    const alreadySaved = rsvpEventIds.has(eventId);

    let result;

    if (alreadySaved) {

        result = await supabase
            .from("rsvps")
            .delete()
            .eq("user_id", dbUserId)
            .eq("event_id", eventId)
            .eq("status", "Going")
            .select("event_id");

    } else {

        result = await supabase
            .from("rsvps")
            .insert({
                user_id: dbUserId,
                event_id: eventId,
                status: "Going"
            })
            .select("event_id");
    }

    if (result.error) {
        throw result.error;
    }

    if (!result.data?.length) {
        throw new Error("The database did not confirm the change.");
    }

    if (alreadySaved) {
        rsvpEventIds.delete(eventId);
    } else {
        rsvpEventIds.add(eventId);
    }

    displayActivities();
}

searchInput.addEventListener("input", displayActivities);

document.getElementById("allEvents")
    .addEventListener("click", () => {
        savedOnly = false;
        displayActivities();
    });

document.getElementById("savedEvents")
    .addEventListener("click", () => {
        savedOnly = true;
        displayActivities();
    });

loadActivities().catch(error => {
    message.textContent = error.message;
});
