
import { supabase } from "./supabase.js";

const message = document.getElementById("notificationMessage");
const container = document.getElementById("notificationList");
const markAllButton = document.getElementById("markAllRead");

let notifications = [];
let dbUserId = null;
let selectedTab = "All";
let busy = false;

// Enable after database permissions are verified.
const markReadEnabled = true;

async function loadNotifications() {

    const { data: auth, error: authError } =
        await supabase.auth.getUser();

    if (authError || !auth.user) {
        window.location.replace("login.html");
        return;
    }

    const { data: userRow, error: userError } =
        await supabase
            .from("users")
            .select("user_id")
            .eq("email", auth.user.email)
            .single();

    if (userError || !userRow) {
        throw new Error("Student profile not found.");
    }

    dbUserId = userRow.user_id;

    const { data, error } =
        await supabase
            .from("notifications")
            .select(`
                notification_id,
                title,
                message,
                notification_type,
                is_read,
                created_at
            `)
            .eq("user_id", dbUserId)
            .order("created_at", { ascending: false });

    if (error) {
        throw error;
    }

    notifications = data || [];

    displayNotifications();
}

function displayNotifications() {

    container.replaceChildren();

    const filtered = notifications.filter(item => {

        if (selectedTab === "All") {
            return true;
        }

        if (selectedTab === "Unread") {
            return !item.is_read;
        }

        return item.notification_type?.toLowerCase()
            === selectedTab.toLowerCase();
    });

    markAllButton.disabled =
        !markReadEnabled ||
        busy ||
        !notifications.some(item => !item.is_read);

    message.textContent = filtered.length
        ? `${filtered.length} notifications`
        : "No notifications to display.";

    filtered.forEach(item => {

        const card = document.createElement("article");

        card.className = item.is_read
            ? "notification-card"
            : "notification-card unread-notification";

        const icon = document.createElement("div");
        icon.className = "notification-icon";

        icon.innerHTML = `
            <svg width="24" height="24"
                 viewBox="0 0 24 24"
                 fill="none"
                 stroke="currentColor"
                 stroke-width="2"
                 stroke-linecap="round"
                 stroke-linejoin="round"
                 aria-hidden="true">
                <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/>
                <path d="M10 21h4"/>
            </svg>
        `;

        const content = document.createElement("div");
        content.className = "notification-content";

        const title = document.createElement("h3");
        title.textContent = item.title || "Notification";

        const description = document.createElement("p");
        description.textContent = item.message || "";

        const metadata = document.createElement("small");

        metadata.textContent =
            (item.notification_type || "General") +
            " • " +
            (item.created_at
                ? new Date(item.created_at).toLocaleDateString()
                : "");

        content.append(title, description, metadata);

        card.append(icon, content);

        if (!item.is_read) {

            const dot = document.createElement("span");
            dot.className = "notification-dot";
            dot.setAttribute("aria-label", "Unread");

            card.appendChild(dot);

            if (markReadEnabled) {

                const button = document.createElement("button");

                button.textContent = "Mark as Read";
                button.className = "notification-read-button";
                button.disabled = busy;

                button.addEventListener("click", () => {
                    markAsRead(item.notification_id);
                });

                content.appendChild(button);
            }
        }

        container.appendChild(card);
    });
}

async function markAsRead(notificationId = null) {

    if (!markReadEnabled || busy || dbUserId === null) {
        return;
    }

    busy = true;
    displayNotifications();

    try {

        let query = supabase
            .from("notifications")
            .update({ is_read: true })
            .eq("user_id", dbUserId)
            .eq("is_read", false);

        if (notificationId !== null) {
            query = query.eq("notification_id", notificationId);
        }

        const { data, error } =
            await query.select("notification_id");

        if (error) {
            throw error;
        }

        const updatedIds = new Set(
            (data || []).map(item => item.notification_id)
        );

        if (!updatedIds.size) {
            throw new Error("No notification updates were confirmed.");
        }

        notifications = notifications.map(item =>
            updatedIds.has(item.notification_id)
                ? { ...item, is_read: true }
                : item
        );

        busy = false;
        displayNotifications();

    } catch (error) {

        busy = false;
        displayNotifications();

        message.textContent =
            "Unable to update notifications: " + error.message;
    }
}

document.querySelectorAll("[data-filter]")
    .forEach(button => {

        button.addEventListener("click", () => {

            selectedTab = button.dataset.filter;

            document.querySelectorAll("[data-filter]")
                .forEach(tab => {
                    tab.classList.remove("selected");
                });

            button.classList.add("selected");

            displayNotifications();
        });
    });

markAllButton.addEventListener("click", () => {
    markAsRead();
});

loadNotifications().catch(error => {

    message.textContent =
        "Unable to load notifications: " + error.message;

});
