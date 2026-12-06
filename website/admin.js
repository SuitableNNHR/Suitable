
import { supabase } from "./supabase.js";

const message = document.getElementById("adminMessage");
const content = document.getElementById("adminContent");

async function loadAdmin() {

    const { data: auth, error: authError } =
        await supabase.auth.getUser();

    if (authError || !auth.user) {
        window.location.replace("login.html");
        return;
    }

    const { data: currentUser, error: roleError } =
        await supabase
            .from("users")
            .select("user_id, first_name, last_name, email, role")
            .eq("email", auth.user.email)
            .maybeSingle();

    if (roleError || currentUser?.role !== "admin") {

        window.location.replace("dashboard.html");

        return;
    }

    content.hidden = false;

    document.querySelector(
    "#createOrgForm button"
    ).disabled = false;

    message.textContent =
    "Administrator verified.";
    
    const { data: organizations, error: orgError } =
        await supabase
            .from("organizations")
            .select("organization_id, name")
            .order("name");

    const orgSelect =
        document.getElementById("selectedOrg");

    orgSelect.replaceChildren();

    const placeholder = document.createElement("option");

    placeholder.value = "";
    placeholder.textContent = "Select an organization";

    orgSelect.appendChild(placeholder);

    if (!orgError) {

        (organizations || []).forEach(org => {

            const option = document.createElement("option");

            option.value = org.organization_id;
            option.textContent = org.name;

            orgSelect.appendChild(option);

        });

    } else {

        message.textContent =
            "Unable to load organizations: " + orgError.message;

    }

    const userList =
        document.getElementById("adminUserList");

    userList.replaceChildren();

    const row = document.createElement("div");

    row.className = "admin-user-row";

    const details = document.createElement("div");

    const name = document.createElement("strong");

    name.textContent =
        `${currentUser.first_name || ""} ${currentUser.last_name || ""}`.trim()
        || "Administrator";

    const email = document.createElement("p");

    email.textContent = currentUser.email;

    const role = document.createElement("span");

    role.className = "admin-role-label";
    role.textContent = "Administrator";

    details.append(name, email);

    row.append(details, role);

    userList.appendChild(row);

    const notice = document.createElement("p");

    notice.textContent =
        "Managing other users requires authorized administrator permissions.";

    userList.appendChild(notice);
}

document.getElementById("createOrgForm")
    .addEventListener("submit", async event => {

        event.preventDefault();

        const form = event.currentTarget;
        const button = form.querySelector("button");

        button.disabled = true;

        message.textContent = "Creating organization...";

        try {

            const { error } = await supabase.rpc(
                "admin_create_organization",
                {
                    p_name: document.getElementById("orgName").value.trim(),

                    p_description: document.getElementById("orgDescription").value.trim(),

                    p_contact_email: document.getElementById("orgEmail").value.trim()
                }
            );

            if (error) throw error;

            form.reset();

            await loadAdmin();

            message.textContent =
                "Organization created successfully!";

        } catch (error) {

            message.textContent =
                "Unable to create organization: " + error.message;

        } finally {

            button.disabled = false;

        }
    });
document.getElementById("assignOfficerForm")
    .addEventListener("submit", event => {
        event.preventDefault();
    });

loadAdmin().catch(error => {

    message.textContent = error.message;

});
