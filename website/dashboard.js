
import { supabase } from "./supabase.js";

async function loadDashboard() {

    const { data, error } =
        await supabase.auth.getUser();

    if (error || !data.user) {

        window.location.replace("login.html");

        return;
    }

    document.getElementById("studentEmail").textContent =
        "Signed in as " + data.user.email;

    document.getElementById("profileEmail").textContent =
        data.user.email;

    const { data: userRow, error: roleError } =
        await supabase
            .from("users")
            .select("role")
            .eq("email", data.user.email)
            .maybeSingle();

    const adminCard =
        document.getElementById("adminCard");

    if (!roleError && userRow?.role === "admin") {

        adminCard.hidden = false;

    } else {

        adminCard.hidden = true;

    }

    if (roleError) {
        console.error("Role lookup failed:", roleError.message);
    }

    document.getElementById("dashboardContent").hidden = false;
}

document.getElementById("logoutButton")
    .addEventListener("click", async function () {

        const { error } =
            await supabase.auth.signOut();

        if (error) {

            document.getElementById("dashboardMessage")
                .textContent =
                "Unable to sign out. Please try again.";

            return;
        }

        window.location.replace("index.html");

    });

loadDashboard().catch(error => {

    document.getElementById("dashboardMessage")
        .textContent = error.message;

});
