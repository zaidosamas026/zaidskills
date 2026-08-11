document.addEventListener(
    "DOMContentLoaded",
    () => {

        setupCoursePage();
        setupCourseDetails();

    }
);


/* =========================
   SAVED COURSES
========================= */

function getBookmarks() {

    return JSON.parse(
        localStorage.getItem(
            "savedCourses"
        )
        || "[]"
    );
}


function saveBookmarks(items) {

    localStorage.setItem(
        "savedCourses",
        JSON.stringify(items)
    );
}


function toggleBookmark(courseId) {

    let saved =
        getBookmarks();

    if (
        saved.includes(
            courseId
        )
    ) {

        saved =
            saved.filter(
                id =>
                    id !== courseId
            );

    } else {

        saved.push(
            courseId
        );
    }

    saveBookmarks(saved);

    return saved.includes(
        courseId
    );
}


/* =========================
   COURSES PAGE
========================= */

function setupCoursePage() {

    const container =
        document.getElementById(
            "courses-container"
        );

    if (!container) {
        return;
    }


    const searchInput =
        document.getElementById(
            "search"
        );

    const skillFilter =
        document.getElementById(
            "skill-filter"
        );


    loadCourses();


    /* =========================
       LIVE SEARCH
    ========================= */

    if (searchInput) {

        let timer;

        searchInput.addEventListener(
            "input",
            () => {

                clearTimeout(timer);

                timer = setTimeout(
                    () => {

                        loadCourses();

                    },
                    300
                );

            }
        );
    }


    /* =========================
       SKILL FILTER
    ========================= */

    if (skillFilter) {

        skillFilter.addEventListener(
            "change",
            () => {

                loadCourses();

            }
        );
    }

}


/* =========================
   LOAD COURSES
========================= */

async function loadCourses() {

    const container =
        document.getElementById(
            "courses-container"
        );

    if (!container) {
        return;
    }


    container.innerHTML = `
        <div class="loading-box">

            <div class="spinner"></div>

            <p>
                Loading courses...
            </p>

        </div>
    `;


    const search =
        document.getElementById(
            "search"
        )?.value.trim()
        || "";


    const skill =
        document.getElementById(
            "skill-filter"
        )?.value
        || "";


    const params =
        new URLSearchParams();


    if (search) {

        params.set(
            "q",
            search
        );

    }


    if (skill) {

        params.set(
            "skill",
            skill
        );

    }


    try {

        const data =
            await API.request(
                `/api/courses?${params.toString()}`
            );


        populateSkillFilter(
            data.courses
        );


        renderCourses(
            data.courses
        );

    } catch (error) {

        container.innerHTML = `
            <div class="error-box">

                <p>
                    ${escapeHtml(
                        error.message
                    )}
                </p>

                <button
                    class="primary-button"
                    onclick="loadCourses()"
                >
                    Retry
                </button>

            </div>
        `;

    }

}


/* =========================
   BUILD SKILL FILTER
========================= */

function populateSkillFilter(courses) {

    const select =
        document.getElementById(
            "skill-filter"
        );

    if (!select) {
        return;
    }


    const currentValue =
        select.value;


    const existingSkills =
        new Set();


    courses.forEach(
        course => {

            const requirements =
                course.skill_requirements
                || "";


            requirements
                .split(",")
                .map(
                    skill =>
                        skill.trim()
                )
                .filter(Boolean)
                .forEach(
                    skill => {

                        existingSkills.add(
                            skill
                        );

                    }
                );

        }
    );


    /*
        لو الفلتر فيه Skills من قبل
        ما بنعيد بناءه كل مرة
        بطريقة تخرب الاختيار.
    */

    if (
        select.options.length
        > 1
    ) {
        return;
    }


    Array.from(
        existingSkills
    )
        .sort()
        .forEach(
            skill => {

                const option =
                    document.createElement(
                        "option"
                    );

                option.value =
                    skill;

                option.textContent =
                    skill;

                select.appendChild(
                    option
                );

            }
        );


    select.value =
        currentValue;

}


/* =========================
   RENDER COURSES
========================= */

function renderCourses(courses) {

    const container =
        document.getElementById(
            "courses-container"
        );

    if (!container) {
        return;
    }


    if (!courses.length) {

        container.innerHTML = `
            <div class="empty-state">

                <h3>
                    No courses found
                </h3>

                <p>
                    Try another search
                    or skill.
                </p>

            </div>
        `;

        return;
    }


    const saved =
        getBookmarks();


    container.innerHTML =
        courses.map(
            course => {


                const tags =
                    (
                        course.skill_requirements
                        || ""
                    )
                    .split(",")
                    .filter(Boolean)
                    .map(
                        skill => `
                            <span class="skill-tag">
                                ${escapeHtml(
                                    skill.trim()
                                )}
                            </span>
                        `
                    )
                    .join("");


                const isSaved =
                    saved.includes(
                        course.id
                    );


                return `
                    <article class="course-card">


                        <span class="course-level">

                            ${
                                course.match_score
                                !== null
                                &&
                                course.match_score
                                !== undefined

                                ?

                                `${course.match_score}% Match`

                                :

                                "Course"
                            }

                        </span>


                        <h3>
                            ${escapeHtml(
                                course.title
                            )}
                        </h3>


                        <p>

                            ${escapeHtml(
                                course.description
                                ||
                                "No description available."
                            )}

                        </p>


                        <p>

                            <strong>
                                Instructor:
                            </strong>

                            ${escapeHtml(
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
                                class="bookmark-button"
                                data-course-id="${course.id}"
                                type="button"
                            >

                                ${
                                    isSaved
                                    ?
                                    "★ Saved"
                                    :
                                    "☆ Save"
                                }

                            </button>


                        </div>


                    </article>
                `;

            }
        )
        .join("");


    setupBookmarkButtons();

}


/* =========================
   BOOKMARK BUTTONS
========================= */

function setupBookmarkButtons() {

    document
        .querySelectorAll(
            ".bookmark-button"
        )
        .forEach(
            button => {

                button.addEventListener(
                    "click",
                    () => {

                        const id =
                            Number(
                                button.dataset.courseId
                            );


                        const saved =
                            toggleBookmark(
                                id
                            );


                        button.textContent =
                            saved
                            ?
                            "★ Saved"
                            :
                            "☆ Save";

                    }
                );

            }
        );

}


/* =========================
   COURSE DETAILS
========================= */

async function setupCourseDetails() {

    const details =
        document.getElementById(
            "course-details"
        );


    if (!details) {
        return;
    }


    const parts =
        window.location
            .pathname
            .split("/");


    const courseId =
        Number(
            parts[
                parts.length - 1
            ]
        );


    if (!courseId) {
        return;
    }


    try {

        const data =
            await API.request(
                `/api/courses/${courseId}`
            );


        const course =
            data.course;


        const title =
            document.getElementById(
                "course-title"
            )
            ||
            details.querySelector(
                "h1"
            );


        if (title) {

            title.textContent =
                course.title;

        }


        const description =
            document.getElementById(
                "course-description"
            );


        if (description) {

            description.textContent =
                course.description
                || "";

        }


        const instructor =
            document.getElementById(
                "course-instructor"
            );


        if (instructor) {

            instructor.textContent =
                course.instructor
                ||
                "Unknown";

        }


        renderRelatedCourses(
            data.related_courses
            || []
        );


    } catch (error) {

        console.error(
            "Course details error:",
            error
        );

    }

}


/* =========================
   RELATED COURSES
========================= */

function renderRelatedCourses(courses) {

    const container =
        document.getElementById(
            "related-courses"
        );


    if (!container) {
        return;
    }


    if (!courses.length) {

        container.innerHTML = `
            <div class="empty-state">

                <p>
                    No related courses yet.
                </p>

            </div>
        `;

        return;
    }


    container.innerHTML =
        courses.map(
            course => `

                <article class="course-card">


                    <h3>
                        ${escapeHtml(
                            course.title
                        )}
                    </h3>


                    <p>

                        ${escapeHtml(
                            course.description
                            ||
                            ""
                        )}

                    </p>


                    <a
                        href="/courses/${course.id}"
                    >
                        View Course
                    </a>


                </article>

            `
        )
        .join("");

}


/* =========================
   HTML SECURITY
========================= */

function escapeHtml(value) {

    const div =
        document.createElement(
            "div"
        );


    div.textContent =
        String(
            value ?? ""
        );


    return div.innerHTML;

}