document.addEventListener(
    "DOMContentLoaded",
    () => {

        loadRecommendations();

        const refresh =
            document.getElementById(
                "refresh-recommendations"
            );

        if (refresh) {

            refresh.addEventListener(
                "click",
                () => {
                    loadRecommendations();
                }
            );
        }
    }
);


async function loadRecommendations() {

    const container =
        document.getElementById(
            "recommendations-container"
        );

    if (!container) return;

    container.innerHTML = `
        <div class="loading-box">
            <div class="spinner"></div>
            <p>
                Finding the best courses for you...
            </p>
        </div>
    `;

    try {

        const data =
            await API.request(
                "/api/recommend",
                {
                    method: "POST",
                    body:
                        JSON.stringify({})
                }
            );

        renderRecommendations(
            data.recommendations
        );

    } catch (error) {

        container.innerHTML = `
            <div class="error-box">

                <p>
                    ${escapeRecommendationText(
                        error.message
                    )}
                </p>

                <button
                    class="primary-button"
                    onclick="loadRecommendations()"
                >
                    Retry
                </button>

            </div>
        `;
    }
}


function renderRecommendations(
    recommendations
) {

    const container =
        document.getElementById(
            "recommendations-container"
        );

    if (!recommendations.length) {

        container.innerHTML = `
            <p class="empty-state">
                No recommendations available yet.
            </p>
        `;

        return;
    }

    container.innerHTML =
        recommendations.map(
            item => {

                const course =
                    item.course;

                return `
                    <article class="course-card">

                        <span class="course-level">
                            ${item.similarity_score}% Match
                        </span>

                        <h3>
                            ${escapeRecommendationText(course.title)}
                        </h3>

                        <p>
                            ${escapeRecommendationText(
                                course.description
                                ||
                                ""
                            )}
                        </p>

                        <p>
                            <strong>
                                Instructor:
                            </strong>

                            ${escapeRecommendationText(
                                course.instructor
                                ||
                                "Unknown"
                            )}
                        </p>

                        <p class="recommendation-reason">
                            ${escapeRecommendationText(
                                item.explanation
                            )}
                        </p>

                        <div class="course-actions">

                            <a href="/courses/${course.id}">
                                View Course
                            </a>

                            <button
                                class="share-button"
                                data-title="${escapeRecommendationText(course.title)}"
                                data-id="${course.id}"
                            >
                                Share
                            </button>

                        </div>

                    </article>
                `;
            }
        )
        .join("");

    setupShareButtons();
}


function setupShareButtons() {

    document
        .querySelectorAll(
            ".share-button"
        )
        .forEach(
            button => {

                button.addEventListener(
                    "click",
                    async () => {

                        const title =
                            button
                                .dataset
                                .title;

                        const id =
                            button
                                .dataset
                                .id;

                        const url =
                            `${window.location.origin}/courses/${id}`;

                        if (
                            navigator.share
                        ) {

                            await navigator.share({
                                title,
                                text:
                                    `Check out ${title}`,
                                url
                            });

                        } else {

                            await navigator
                                .clipboard
                                .writeText(
                                    url
                                );

                            button.textContent =
                                "Copied!";

                            setTimeout(
                                () => {
                                    button.textContent =
                                        "Share";
                                },
                                1500
                            );
                        }
                    }
                );
            }
        );
}


function escapeRecommendationText(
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
