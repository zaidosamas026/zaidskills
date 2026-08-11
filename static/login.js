document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("login-form");
    const message = document.getElementById("message");

    if (!form) return;

    form.addEventListener("submit", async (event) => {
        event.preventDefault();

        const email =
            document.getElementById("email").value.trim();

        const password =
            document.getElementById("password").value;

        try {
            const response = await fetch(
                "/api/auth/login",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        email,
                        password
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                message.className = "error";
                message.textContent =
                    data.error || "Login failed";
                return;
            }

            localStorage.setItem(
                "token",
                data.token
            );

            window.location.href = "/courses";

        } catch (error) {
            message.className = "error";
            message.textContent =
                "Unable to connect to server.";
        }
    });
});
