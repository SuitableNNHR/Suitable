
import { supabase } from "./supabase.js";

const message = document.getElementById("scannerMessage");
const startButton = document.getElementById("startCamera");
const stopButton = document.getElementById("stopCamera");
const checkInButton = document.getElementById("checkInButton");
const reader = document.getElementById("qrReader");

let scanner = null;
let cameraRunning = false;
let processing = false;

// Attendance writes remain disabled until verified.
const attendanceEnabled = false;

function showMessage(text, error = false) {

    message.textContent = text;
    message.style.color = error ? "#b91c1c" : "#15803d";

}

async function initialize() {

    const { data, error } = await supabase.auth.getUser();

    if (error || !data.user) {
        window.location.replace("login.html");
        return;
    }

    startButton.disabled = false;
    checkInButton.disabled = false;

    showMessage("Ready to scan an event QR code.");

}

async function processEventCode(rawData) {

    if (processing) return;

    processing = true;
    checkInButton.disabled = true;

    showMessage("Verifying event check-in...");

    try {

        const cleaned = String(rawData)
            .trim()
            .replace(/^event:/i, "")
            .trim();

        const eventId = Number(cleaned);

        if (!/^\d+$/.test(cleaned) ||
            !Number.isSafeInteger(eventId) ||
            eventId <= 0) {

            throw new Error("Invalid event QR code.");
        }

        const { data: eventRow, error: eventError } =
            await supabase
                .from("events")
                .select("event_id, event_name")
                .eq("event_id", eventId)
                .single();

        if (eventError || !eventRow) {
            throw new Error("Event not found or unavailable.");
        }

        const { data: auth, error: authError } =
            await supabase.auth.getUser();

        if (authError || !auth.user?.email) {
            throw new Error("You must be signed in.");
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

        if (!attendanceEnabled) {

            showMessage(
                "Event verified: " + eventRow.event_name +
                ". Attendance recording is not enabled yet."
            );

            return;
        }

    } catch (error) {

        showMessage(error.message || "Check-in failed.", true);

    } finally {

        processing = false;
        checkInButton.disabled = false;

    }
}

async function stopCamera() {

    if (scanner && cameraRunning) {

        await scanner.stop();
        scanner.clear();

        cameraRunning = false;
    }

    reader.hidden = true;
    startButton.hidden = false;
    startButton.disabled = false;
    stopButton.hidden = true;

}

startButton.addEventListener("click", async () => {

    startButton.disabled = true;

    try {

        if (!window.Html5Qrcode) {
            throw new Error("Scanner library could not load.");
        }

        reader.hidden = false;

        scanner = new Html5Qrcode("qrReader");

        let detected = false;

        await scanner.start(

            { facingMode: "environment" },

            {
                fps: 10,
                qrbox: { width: 200, height: 200 }
            },

            async decodedText => {

                if (detected) return;

                detected = true;

                try {

                    await stopCamera();
                    await processEventCode(decodedText);

                } catch (error) {

                    showMessage(error.message, true);

                }
            },

            () => {}
        );

        cameraRunning = true;

        startButton.hidden = true;
        stopButton.hidden = false;

        showMessage("Point your camera at the event QR code.");

    } catch (error) {

        reader.hidden = true;
        startButton.disabled = false;

        showMessage(
            "Unable to access camera. You can enter the event ID manually.",
            true
        );
    }
});

stopButton.addEventListener("click", async () => {

    try {

        await stopCamera();
        showMessage("Camera stopped.");

    } catch (error) {

        showMessage(error.message, true);

    }
});

document.getElementById("manualForm")
    .addEventListener("submit", async event => {

        event.preventDefault();

        try {

            await stopCamera();

            const code =
                document.getElementById("manualCode").value;

            await processEventCode(code);

        } catch (error) {

            showMessage(error.message, true);

        }
    });

initialize().catch(error => {

    showMessage(error.message, true);

});
