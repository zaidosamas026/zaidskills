document.addEventListener(
    "DOMContentLoaded",
    () => {

        loadSavedCourses();

    }
);


/* =========================================
   GET SAVED IDS
========================================= */

function getSavedCourseIds() {

    return JSON.parse(
        localStorage.getItem(
            "savedCourses"
        )
        || "[]"
    );
}


/* =========================================
   SAVE IDS
========================================= */

function saveCourseIds(ids) {

    localStorage.setItem(
        "savedCourses",
        JSON.stringify(ids)
    );
}


/* =========================================
   LOAD SAVED COURSES
========================================= */

async function loadSavedCourses() {

    const container =
        document.getElementById(
            "saved-courses-container"
        );


    if (!container) return;


    const savedIds =
        getSavedCourseIds();


    updateSavedCount(
        savedIds.length
    );


    if (!savedIds.length) {

        container.innerHTML = `
            <div class="empty-state">

                <h3>
                    No saved courses yet
                </h3>

                <p>
                    Go to Courses and click Save
                    on any course you like.
                </p>

                <a
                    href="/courses"
                    class="primary-button"
                >
                    Browse Courses
                </a>

            </div>
        `;

        return;
    }


    container.innerHTML = `
        <div class="loading-box">

            <div class="spinner"></div>

            <p>
                Loading saved courses...
            </p>

        </div>
    `;


    try {

        const data =
            await API.request(
                "/api/courses?page=1&limit=50"
            );


        const allCourses =
            data.courses || [];


        const savedCourses =
            allCourses.filter(
                course =>
                    savedIds.includes(
                        course.id
                    )
            );


        renderSavedCourses(
            savedCourses
        );


    } catch (error) {

        container.innerHTML = `
            <div class="error-box">

                <p>
                    ${escapeSavedText(
                        error.message
                    )}
                </p>

                <button
                    class="primary-button"
                    onclick="loadSavedCourses()"
                >
                    Retry
                </button>

            </div>
        `;
    }
}


/* =========================================
   RENDER SAVED COURSES
========================================= */

function renderSavedCourses(
    courses
) {

    const container =
        document.getElementById(
            "saved-courses-container"
        );


    if (!container) return;


    if (!courses.length) {

        container.innerHTML = `
            <div class="empty-state">

                No saved courses found.

            </div>
        `;

        return;
    }


    container.innerHTML =
        courses.map(
            course => {

                const tags =
                    (
                        course.skill_requirements
                        || ""
                    )
                    .split(",")
                    .map(
                        skill =>
                            skill.trim()
                    )
                    .filter(Boolean)
                    .map(
                        skill => `
                            <span class="skill-tag">
                                ${escapeSavedText(
                                    skill
                                )}
                            </span>
                        `
                    )
                    .join("");


                return `
                    <article class="course-card">

                        <span class="course-level">
                            Saved
                        </span>


                        <h3>
                            ${escapeSavedText(
                                course.title
                            )}
                        </h3>


                        <p>
                            ${escapeSavedText(
                                course.description
                                ||
                                "No description available."
                            )}
                        </p>


                        <p>

                            <strong>
                                Instructor:
                            </strong>

                            ${escapeSavedText(
                                course.instructor
                                ||
                                "Unknown"
                            )}

                        </p>


                        <div class="skill-tags">
                            ${tags}
                        </div>


                        <div class="course-actions">

                            <a
                                href="/courses/${course.id}"
                            >
                                View Details
                            </a>


                            <button
                                class="remove-saved-button"
                                data-course-id="${course.id}"
                                type="button"
                            >
                                Remove
                            </button>

                        </div>

                    </article>
                `;
            }
        )
        .join("");


    setupRemoveButtons();
}


/* =========================================
   REMOVE SAVED COURSE
========================================= */

function setupRemoveButtons() {

    document
        .querySelectorAll(
            ".remove-saved-button"
        )
        .forEach(
            button => {

                button.addEventListener(
                    "click",
                    () => {

                        const courseId =
                            Number(
                                button.dataset.courseId
                            );


                        let savedIds =
                            getSavedCourseIds();


                        savedIds =
                            savedIds.filter(
                                id =>
                                    id !== courseId
                            );


                        saveCourseIds(
                            savedIds
                        );


                        loadSavedCourses();

                    }
                );

            }
        );
}


/* =========================================
   SAVED COUNT
========================================= */

function updateSavedCount(count) {

    const element =
        document.getElementById(
            "saved-count"
        );


    if (!element) return;


    element.textContent =
        `${count} course${
            count === 1
                ? ""
                : "s"
        }`;
}


/* =========================================
   ESCAPE HTML
========================================= */

function escapeSavedText(value) {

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
