
import { supabase } from "./supabase.js";

const message = document.getElementById("eventMessage");
const button = document.getElementById("eventRsvpButton");

const eventId = Number(
    new URLSearchParams(window.location.search).get("id")
);

let dbUserId = null;
let rsvpStatus = null;
let busy = false;

function setText(id, value) {
    document.getElementById(id).textContent = value;
}

function updateButton() {

    button.disabled =
        busy ||
        dbUserId === null ||
        (rsvpStatus !== null && rsvpStatus !== "Going");

    if (busy) {
        button.textContent = "Updating...";
    } else if (rsvpStatus === "Attended") {
        button.textContent = "✓ Attended";
    } else if (rsvpStatus === "Going") {
        button.textContent = "♥ Cancel RSVP";
    } else if (rsvpStatus !== null) {
        button.textContent = "RSVP Status: " + rsvpStatus;
    } else {
        button.textContent = "♡ RSVP / Register";
    }

    button.classList.toggle(
        "registered-event",
        rsvpStatus === "Going" || rsvpStatus === "Attended"
    );
}

async function loadEvent() {

    const { data: auth, error: authError } =
        await supabase.auth.getUser();

    if (authError || !auth.user) {
        window.location.replace("login.html");
        return;
    }

    if (!Number.isSafeInteger(eventId) || eventId <= 0) {
        throw new Error("Invalid event ID.");
    }

    const { data: activity, error } =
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
                organizations(name, description, contact_email)
            `)
            .eq("event_id", eventId)
            .single();

    if (error || !activity) {
        throw new Error("Unable to load event details.");
    }

    setText("eventName", activity.event_name);

    setText(
        "eventSubtitle",
        activity.organizations?.name || "Campus Activity"
    );

    setText(
        "eventOrganization",
        activity.organizations?.name || "Campus Organization"
    );

    setText(
        "eventDate",
        (activity.event_date || "Date unavailable") +
        (activity.event_time
            ? " at " + activity.event_time.slice(0, 5)
            : "")
    );

    setText(
        "eventLocation",
        activity.location || "Location TBA"
    );

    setText(
        "eventDescription",
        activity.description || "No description provided."
    );

    setText(
        "eventContact",
        activity.organizations?.contact_email || "Not available"
    );

    document.getElementById("eventContent").hidden = false;

    const { data: userRow, error: userError } =
        await supabase
            .from("users")
            .select("user_id")
            .eq("email", auth.user.email)
            .single();

    if (userError || !userRow) {
        throw new Error("Student profile not found.");
    }

    const { data: existingRsvp, error: rsvpError } =
        await supabase
            .from("rsvps")
            .select("rsvp_id, status")
            .eq("user_id", userRow.user_id)
            .eq("event_id", eventId)
            .maybeSingle();

    if (rsvpError) {
        throw rsvpError;
    }

    dbUserId = userRow.user_id;
    rsvpStatus = existingRsvp?.status ?? null;

    updateButton();

    message.textContent = "";
}

button.addEventListener("click", async () => {

    if (busy || dbUserId === null) return;

    if (rsvpStatus !== null && rsvpStatus !== "Going") {
        return;
    }

    busy = true;
    updateButton();

    try {

        let result;

        if (rsvpStatus === "Going") {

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
            throw new Error("Database did not confirm the update.");
        }

        rsvpStatus = rsvpStatus === "Going"
            ? null
            : "Going";

        message.style.color = "#15803d";

        message.textContent = rsvpStatus === "Going"
            ? "RSVP completed successfully!"
            : "RSVP cancelled successfully.";

    } catch (error) {

        message.style.color = "#b91c1c";
        message.textContent = error.message;

    } finally {

        busy = false;
        updateButton();

    }
});

loadEvent().catch(error => {

    message.style.color = "#b91c1c";
    message.textContent = error.message;

});
