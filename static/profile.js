document.addEventListener(
    "DOMContentLoaded",
    () => {

        loadProfile();

    }
);


async function loadProfile() {

    showProfileLoading();

    try {

        const data =
            await API.request(
                "/api/users/me"
            );

        renderProfile(
            data.user
        );

    } catch (error) {

        showProfileError(
            error.message
        );
    }
}


function showProfileLoading() {

    const username =
        document.getElementById(
            "profile-username"
        );

    if (username) {
        username.textContent =
            "Loading...";
    }
}


function showProfileError(
    message
) {

    const username =
        document.getElementById(
            "profile-username"
        );

    if (username) {
        username.textContent =
            message;
    }
}


function renderProfile(user) {

    setText(
        "profile-username",
        user.username
    );

    setText(
        "profile-email",
        user.email
    );

    setText(
        "profile-phone",
        user.phone
        ||
        "Not provided"
    );

    setText(
        "profile-age",
        user.age
        ??
        "Not provided"
    );

    setText(
        "profile-major",
        user.major
        ||
        "Not provided"
    );

    renderSkills(
        user.skills
        ||
        []
    );

    renderMemberSince(
        user.created_at
    );

    renderSavedCourses();
}


function setText(
    id,
    value
) {

    const element =
        document.getElementById(
            id
        );

    if (element) {
        element.textContent =
            value;
    }
}


function renderSkills(skills) {

    const container =
        document.getElementById(
            "profile-skills"
        );

    if (!container) return;

    if (!skills.length) {

        container.innerHTML = `
            <p>
                No skills added yet.
            </p>
        `;

        return;
    }

    container.innerHTML =
        skills.map(
            skill => `
                <article class="profile-skill">

                    <div>
                        <h3>
                            ${escapeProfileText(skill.name)}
                        </h3>

                        <p>
                            Skill
                        </p>
                    </div>

                    <span>
                        ${escapeProfileText(
                            skill.proficiency_level
                        )}
                    </span>

                </article>
            `
        )
        .join("");
}


function renderMemberSince(
    createdAt
) {

    const element =
        document.getElementById(
            "member-since"
        );

    if (
        !element
        ||
        !createdAt
    ) {
        return;
    }

    const date =
        new Date(
            createdAt
        );

    element.textContent =
        date.getFullYear();
}


function renderSavedCourses() {

    const element =
        document.getElementById(
            "saved-courses-count"
        );

    if (!element) return;

    const saved =
        JSON.parse(
            localStorage.getItem(
                "savedCourses"
            )
            ||
            "[]"
        );

    element.textContent =
        saved.length;
}


function escapeProfileText(
    value
) {

    const element =
        document.createElement(
            "div"
        );

    element.textContent =
        String(
            value ?? ""
        );

    return element.innerHTML;
}
