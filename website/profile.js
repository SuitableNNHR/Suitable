
import { supabase } from "./supabase.js";

const message = document.getElementById("profileMessage");

async function loadProfile() {

    const { data: auth, error: authError } =
        await supabase.auth.getUser();

    if (authError || !auth.user) {
        window.location.replace("login.html");
        return;
    }

    const user = auth.user;

    document.getElementById("accountEmail").textContent =
        user.email;

    document.getElementById("profileContent").hidden = false;

    // Retrieve the name entered during registration

    const registeredName =
        user.user_metadata?.full_name?.trim() || "";

    // Retrieve the student's database profile

    const { data: profile, error: profileError } =
        await supabase
            .from("users")
            .select("user_id, first_name, last_name, email, role")
            .eq("email", user.email)
            .maybeSingle();

    // Determine the student's display name

    const databaseName =
        `${profile?.first_name || ""} ${profile?.last_name || ""}`
        .trim();

    const fullName =
        databaseName && databaseName.toLowerCase() !== "student"
            ? databaseName
            : registeredName || databaseName || "KSU Student";

    // Generate initials automatically

    const nameParts = fullName.split(/\s+/).filter(Boolean);

    const initials = (
        nameParts.length > 1
            ? nameParts[0][0] + nameParts[nameParts.length - 1][0]
            : nameParts[0]?.[0] || "KS"
    ).toUpperCase();

    document.getElementById("fullName").textContent =
        fullName;

    document.getElementById("profileAvatar").textContent =
        initials;

    document.getElementById("accountRole").textContent =
        profile?.role || "student";

    if (profileError) {

        message.textContent =
            "Unable to load profile: " + profileError.message;

        return;
    }

    if (!profile) {

        message.textContent =
            "Your account does not have a matching student profile.";

        return;
    }

    // Retrieve organization and RSVP statistics

    const [memberships, rsvps] = await Promise.all([

        supabase
            .from("memberships")
            .select("membership_id", {
                count: "exact",
                head: true
            })
            .eq("user_id", profile.user_id),

        supabase
            .from("rsvps")
            .select("rsvp_id", {
                count: "exact",
                head: true
            })
            .eq("user_id", profile.user_id)
            .eq("status", "Going")
    ]);

    if (!memberships.error) {

        document.getElementById("orgCount").textContent =
            memberships.count || 0;
    }

    if (!rsvps.error) {

        document.getElementById("rsvpCount").textContent =
            rsvps.count || 0;
    }

    if (memberships.error || rsvps.error) {

        message.textContent =
            "Some profile statistics could not be loaded: " +
            (memberships.error || rsvps.error).message;

        return;
    }

    const orgCount = memberships.count || 0;

    const rsvpCount = rsvps.count || 0;

    // Calculate engagement points

    const totalPoints = rsvpCount * 10 + orgCount * 25;

    document.getElementById("totalPoints").textContent =
        totalPoints;

    message.textContent = "";
}

// Sign out functionality

document.getElementById("profileLogout")
    .addEventListener("click", async () => {

        if (!window.confirm("Are you sure you want to sign out?")) {

            return;
        }

        const { error } = await supabase.auth.signOut();

        if (error) {

            message.textContent = error.message;

            return;
        }

        window.location.replace("login.html");
    });

loadProfile().catch(error => {

    message.textContent = error.message;

});
