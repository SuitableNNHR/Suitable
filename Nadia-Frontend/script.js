const loginForm = document.getElementById("loginForm");


loginForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const email =
        document.getElementById("email").value.trim();


    if (email === "") {

        alert("Please enter your school email address.");

        return;
    }


    alert("Welcome to Suitable!");

});


function showHelp() {

    alert(
        "Need help? Please contact your campus support team."
    );

}