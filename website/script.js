
import { supabase } from "./supabase.js";

const loginForm = document.getElementById("loginForm");

const loginButton = document.getElementById("loginButton");

const loginMessage = document.getElementById("loginMessage");


loginForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    const email = document.getElementById("email")
        .value.trim().toLowerCase();

    const password = document.getElementById("password").value;

    loginMessage.textContent = "";

    if (!email || !password) {

        loginMessage.textContent =
            "Please enter your email and password.";

        return;
    }

    loginButton.disabled = true;

    loginButton.textContent = "Signing in...";

    try {

        const { data, error } =
            await supabase.auth.signInWithPassword({
                email: email,
                password: password
            });

        if (error) {
            throw error;
        }

        if (!data.session) {
            throw new Error("No active session.");
        }

        window.location.replace("dashboard.html");

    } catch (error) {

        loginMessage.textContent =
            "Unable to sign in. Check your Suitable account credentials.";

        loginMessage.style.color = "#b91c1c";

    } finally {

        loginButton.disabled = false;

        loginButton.textContent = "Sign In";

    }

});


document.getElementById("helpButton")
    .addEventListener("click", function() {

        alert(
            "Please contact the Suitable project team for assistance."
        );

    });
