
import { supabase } from "./supabase.js";

let organizations = [];
let myOrgIds = new Set();
let dbUserId = null;
let busy = false;

// Enable only after secure membership permissions are verified.
const membershipWritesEnabled = true;
let myOnly =
    new URLSearchParams(window.location.search)
        .get("mine") === "1";

const message = document.getElementById("orgMessage");
const container = document.getElementById("organizationList");
const search = document.getElementById("activitySearch");

async function loadOrganizations() {

    const { data: auth, error: authError } =
        await supabase.auth.getUser();

    if (authError || !auth.user) {
        window.location.replace("login.html");
        return;
    }

    const { data: orgs, error: orgError } =
        await supabase
            .from("organizations")
            .select("organization_id, name, description, contact_email")
            .order("name");

    if (orgError) {
        message.textContent =
            "Unable to load organizations: " + orgError.message;
        return;
    }

    organizations = orgs || [];

    const { data: userRow, error: userError } =
        await supabase
            .from("users")
            .select("user_id")
            .eq("email", auth.user.email)
            .maybeSingle();

    if (userError || !userRow) {
        displayOrganizations();
        message.textContent =
            "Organizations loaded, but your student profile is unavailable.";
        return;
    }

    const { data: memberships, error: memberError } =
        await supabase
            .from("memberships")
            .select("organization_id")
            .eq("user_id", userRow.user_id);

    if (memberError) {
        displayOrganizations();
        message.textContent =
            "Unable to load memberships: " + memberError.message;
        return;
    }

    dbUserId = userRow.user_id;

    myOrgIds = new Set(
        (memberships || []).map(row => row.organization_id)
    );

    displayOrganizations();
}

function displayOrganizations() {

    container.replaceChildren();

    const query = search.value.toLowerCase().trim();

    const filtered = organizations.filter(org => {

        const matchesSearch =
            (org.name || "").toLowerCase().includes(query) ||
            (org.description || "").toLowerCase().includes(query);

        const matchesTab =
            !myOnly || myOrgIds.has(org.organization_id);

        return matchesSearch && matchesTab;
    });

    document.getElementById("allOrgs")
        .classList.toggle("active-filter", !myOnly);

    document.getElementById("myOrgs")
        .classList.toggle("active-filter", myOnly);

    message.textContent = filtered.length
        ? `${filtered.length} organizations found.`
        : myOnly
            ? "No matching memberships found."
            : "No organizations found.";

    filtered.forEach(org => {

        const card = document.createElement("article");
        card.className = "organization-card";

        const logo = document.createElement("div");
        logo.className = "organization-logo";

        logo.textContent = (org.name || "Organization")
            .trim()
            .split(/\s+/)
            .slice(0, 3)
            .map(word => word[0])
            .join("")
            .toUpperCase();

        const title = document.createElement("h3");
        title.textContent = org.name;

        const description = document.createElement("p");
        description.textContent =
            org.description || "No description available.";

        const contact = document.createElement("p");
        contact.textContent =
            "Contact: " + (org.contact_email || "Not available");

        const status = document.createElement("p");
        status.className = "organization-status";

        const isMember = myOrgIds.has(org.organization_id);

        status.textContent = isMember
            ? "✓ Member"
            : "KSU Student Organization";

        const details = document.createElement("a");
        details.className = "organization-details";
        details.textContent = "View Organization";
        details.href =
            "organization-profile.html?id=" +
            encodeURIComponent(org.organization_id);

        const button = document.createElement("button");
        button.className = "organization-join";

        button.textContent = isMember
            ? "Leave Organization"
            : "Join Organization";

        button.disabled =
            !membershipWritesEnabled ||
            dbUserId === null ||
            busy;

        button.addEventListener("click", async () => {

            if (busy || !membershipWritesEnabled) return;

            busy = true;
            displayOrganizations();

            try {
                await toggleMembership(org.organization_id);
            } catch (error) {
                busy = false;
                displayOrganizations();
                message.textContent =
                    "Unable to update membership: " + error.message;
                return;
            }

            busy = false;
            displayOrganizations();
        });

        card.append(
            logo,
            title,
            description,
            contact,
            status,
            details,
            button
        );

        container.appendChild(card);
    });
}

async function toggleMembership(orgId) {

    if (dbUserId === null || !membershipWritesEnabled) return;

    const isMember = myOrgIds.has(orgId);

    let result;

    if (isMember) {

        result = await supabase
            .from("memberships")
            .delete()
            .eq("user_id", dbUserId)
            .eq("organization_id", orgId)
            .select("membership_id");

    } else {

        result = await supabase
            .from("memberships")
            .insert({
                user_id: dbUserId,
                organization_id: orgId,
                position: "Member"
            })
            .select("membership_id");
    }

    if (result.error) {
        throw result.error;
    }

    if (!result.data?.length) {
        throw new Error("Membership change was not confirmed.");
    }

    if (isMember) {
        myOrgIds.delete(orgId);
    } else {
        myOrgIds.add(orgId);
    }
}

search.addEventListener("input", displayOrganizations);

document.getElementById("allOrgs")
    .addEventListener("click", () => {
        myOnly = false;
        displayOrganizations();
    });

document.getElementById("myOrgs")
    .addEventListener("click", () => {
        myOnly = true;
        displayOrganizations();
    });

loadOrganizations().catch(error => {
    message.textContent = error.message;
});
