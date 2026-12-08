
import { supabase } from "./supabase.js";

const message = document.getElementById("orgProfileMessage");

async function loadOrganization() {

    const { data: auth, error: authError } =
        await supabase.auth.getUser();

    if (authError || !auth.user) {
        window.location.replace("login.html");
        return;
    }

    const id = Number(
        new URLSearchParams(window.location.search).get("id")
    );

    if (!Number.isSafeInteger(id) || id <= 0) {
        message.textContent = "Invalid organization.";
        return;
    }

    const { data: org, error: orgError } =
        await supabase
            .from("organizations")
            .select("organization_id, name, description, contact_email")
            .eq("organization_id", id)
            .maybeSingle();

    if (orgError || !org) {
        message.textContent =
            orgError?.message || "Organization not found.";
        return;
    }

    document.getElementById("orgName").textContent =
        org.name;

    document.getElementById("orgDescription").textContent =
        org.description || "No description available.";

    document.getElementById("orgContact").textContent =
        "Contact: " + (org.contact_email || "Not available");

    document.getElementById("orgAvatar").textContent =
        (org.name || "Organization")
            .trim()
            .split(/\s+/)
            .slice(0, 3)
            .map(word => word[0])
            .join("")
            .toUpperCase();

    document.getElementById("orgProfileContent").hidden = false;

    const today = new Intl.DateTimeFormat("en-CA", {
        timeZone: "America/New_York",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    }).format(new Date());

    const { data: events, error: eventError } =
        await supabase
            .from("events")
            .select("event_id, event_name, event_date, event_time, location")
            .eq("organization_id", id)
            .gte("event_date", today)
            .order("event_date");

    const eventContainer = document.getElementById("orgEvents");

    if (eventError) {

        eventContainer.textContent =
            "Unable to load events: " + eventError.message;

    } else if (!events?.length) {

        eventContainer.textContent =
            "No upcoming events scheduled.";

    } else {

        events.forEach(event => {

            const card = document.createElement("article");
            card.className = "activity-card";

            const title = document.createElement("h3");
            title.textContent = event.event_name;

            const date = document.createElement("p");
            date.textContent =
                event.event_date +
                (event.event_time
                    ? " at " + event.event_time.slice(0, 5)
                    : "");

            const location = document.createElement("p");
            location.textContent =
                event.location || "Location unavailable";

            card.append(title, date, location);
            eventContainer.appendChild(card);
        });
    }

    const status = document.getElementById("membershipStatus");

    const { data: userRow, error: userError } =
        await supabase
            .from("users")
            .select("user_id")
            .eq("email", auth.user.email)
            .maybeSingle();

    if (userError || !userRow) {
        status.textContent = "Membership status unavailable.";
    } else {

        const { data: membership, error: memberError } =
            await supabase
                .from("memberships")
                .select("membership_id, position")
                .eq("user_id", userRow.user_id)
                .eq("organization_id", id)
                .maybeSingle();

        status.textContent = memberError
            ? "Membership status unavailable."
            : membership
                ? "Member • " + (membership.position || "Member")
                : "Not a member";
    }

    message.textContent = "";
}

loadOrganization().catch(error => {
    message.textContent = error.message;
});
