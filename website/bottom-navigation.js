
const navigationItems = [
    { label: "Home", icon: "house", page: "dashboard.html" },
    { label: "Activities", icon: "calendar-days", page: "activities.html" },
    { label: "Scan QR", icon: "qr-code", page: "qrscanner.html" },
    { label: "Notifications", icon: "bell", page: "notifications.html" },
    { label: "Profile", icon: "user-round", page: "profile.html" }
];

const currentPage = window.location.pathname.split("/").pop();

const navigation = document.createElement("nav");

navigation.className = "bottom-navigation";
navigation.setAttribute("aria-label", "Bottom navigation");

navigationItems.forEach(item => {

    const link = document.createElement("a");

    link.href = item.page;
    link.className = "bottom-nav-item";

    if (
    currentPage === item.page ||
    (
        currentPage === "activity-details.html" &&
        item.page === "activities.html"
    )
) {
        link.classList.add("active");
        link.setAttribute("aria-current", "page");
    }

    const icon = document.createElement("i");
    icon.setAttribute("data-lucide", item.icon);
    icon.className = "bottom-nav-icon";
    icon.setAttribute("aria-hidden", "true");

    const label = document.createElement("span");
    label.textContent = item.label;

    link.append(icon, label);
    navigation.appendChild(link);
});

document.body.classList.add("has-bottom-navigation");
document.body.appendChild(navigation);

// Load professional Lucide icons

const iconScript = document.createElement("script");

iconScript.src =
    "https://unpkg.com/lucide@0.468.0/dist/umd/lucide.min.js";

iconScript.onload = () => {
    window.lucide.createIcons();
};

document.head.appendChild(iconScript);
