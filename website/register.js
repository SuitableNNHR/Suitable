
import { supabase } from "./supabase.js";

const registerForm = document.getElementById("registerForm");
const message = document.getElementById("registerMessage");
const button = document.getElementById("registerButton");

registerForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    const fullName = document.getElementById("fullName")
        .value.trim();

    const nameParts = fullName.split(/\s+/);

    const firstName = nameParts[0];
    const lastName = nameParts.slice(1).join(" ");

    const email = document.getElementById("email")
        .value.trim().toLowerCase();

    const password = document.getElementById("password").value;

    const confirmPassword =
        document.getElementById("confirmPassword").value;

    message.style.color = "#b91c1c";
    message.textContent = "";

    if (!fullName) {

        message.textContent = "Please enter your full name.";

        return;
    }

    if (!email.endsWith("@students.kennesaw.edu") &&
        !email.endsWith("@kennesaw.edu")) {

        message.textContent =
            "Please use a valid KSU email address.";

        return;
    }

    if (password.length < 8) {

        message.textContent =
            "Password must contain at least 8 characters.";

        return;
    }

    if (password !== confirmPassword) {

        message.textContent = "Passwords do not match.";

        return;
    }

    button.disabled = true;
    button.textContent = "Creating account...";

    try {

        const { error } = await supabase.auth.signUp({

            email: email,
            password: password,

            options: {

                data: {
                    full_name: fullName,
                    first_name: firstName,
                    last_name: lastName
                },

                emailRedirectTo: new URL(
                    "login.html",
                    window.location.href
                ).href
            }
        });

        if (error) {
            throw error;
        }

        message.style.color = "green";

        message.textContent =
            "Check your email for a confirmation link if registration was successful.";

        registerForm.reset();

    } catch (error) {

        message.textContent = error.message;

    } finally {

        button.disabled = false;
        button.textContent = "Create Account";

    }

});
