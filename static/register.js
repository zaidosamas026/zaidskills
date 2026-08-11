document.addEventListener("DOMContentLoaded", () => {
    const form =
        document.getElementById("register-form");

    const message =
        document.getElementById("message");

    if (!form) return;

    form.addEventListener("submit", async (event) => {
        event.preventDefault();

        const selectedSkills = [];

        document
            .querySelectorAll(
                'input[name="skills"]:checked'
            )
            .forEach((checkbox) => {

                const skillName = checkbox.value;

                const proficiency =
                    document.querySelector(
                        `[data-skill="${skillName}"]`
                    );

                selectedSkills.push({
                    name: skillName,
                    proficiency_level:
                        proficiency
                            ? proficiency.value
                            : "beginner"
                });
            });

        const data = {
            username:
                document.getElementById("username").value.trim(),

            email:
                document.getElementById("email").value.trim(),

            password:
                document.getElementById("password").value,

            phone:
                document.getElementById("phone").value.trim(),

            age:
                Number(
                    document.getElementById("age").value
                ),

            major:
                document.getElementById("major").value.trim(),

            skills: selectedSkills
        };

        try {
            const response = await fetch(
                "/api/auth/register",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(data)
                }
            );

            const result = await response.json();

            if (!response.ok) {
                message.className = "error";
                message.textContent =
                    result.error || "Registration failed";
                return;
            }

            localStorage.setItem(
                "token",
                result.token
            );

            window.location.href = "/courses";

        } catch (error) {
            message.className = "error";
            message.textContent =
                "Unable to connect to server.";
        }
    });
});
