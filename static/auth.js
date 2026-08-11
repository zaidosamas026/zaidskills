document.addEventListener(
    "DOMContentLoaded",
    () => {

        setupPasswordToggle();
        setupCountrySelector();
        setupMajorSelector();
        setupLogin();
        setupRegister();

    }
);


/* =========================================
   MESSAGE
========================================= */

function showAuthMessage(
    message,
    type = "error"
) {

    const element =
        document.getElementById(
            "message"
        );

    if (!element) return;

    element.textContent = message;
    element.className = type;
}


function clearAuthMessage() {

    const element =
        document.getElementById(
            "message"
        );

    if (!element) return;

    element.textContent = "";
    element.className = "";
}


/* =========================================
   BUTTON LOADING
========================================= */

function setButtonLoading(
    button,
    loading,
    loadingText
) {

    if (!button) return;

    if (loading) {

        button.dataset.originalText =
            button.textContent;

        button.disabled = true;

        button.textContent =
            loadingText;

    } else {

        button.disabled = false;

        button.textContent =
            button.dataset.originalText
            || "Submit";

    }
}


/* =========================================
   PASSWORD SHOW/HIDE
========================================= */

function setupPasswordToggle() {

    const input =
        document.getElementById(
            "password"
        );

    const button =
        document.getElementById(
            "password-toggle"
        );


    if (!input || !button) {
        return;
    }


    button.addEventListener(
        "click",
        () => {

            const hidden =
                input.type === "password";


            input.type =
                hidden
                    ? "text"
                    : "password";


            button.textContent =
                hidden
                    ? "🙈"
                    : "👁";

        }
    );
}


/* =========================================
   COUNTRIES
========================================= */

const countries = [

    {
        name: "Jordan",
        code: "+962",
        flag: "🇯🇴",
        minLength: 9,
        maxLength: 9,
        placeholder: "791234567"
    },

    {
        name: "Saudi Arabia",
        code: "+966",
        flag: "🇸🇦",
        minLength: 9,
        maxLength: 9,
        placeholder: "512345678"
    },

    {
        name: "United Arab Emirates",
        code: "+971",
        flag: "🇦🇪",
        minLength: 9,
        maxLength: 9,
        placeholder: "501234567"
    },

    {
        name: "Kuwait",
        code: "+965",
        flag: "🇰🇼",
        minLength: 8,
        maxLength: 8,
        placeholder: "51234567"
    },

    {
        name: "Qatar",
        code: "+974",
        flag: "🇶🇦",
        minLength: 8,
        maxLength: 8,
        placeholder: "33123456"
    },

    {
        name: "Bahrain",
        code: "+973",
        flag: "🇧🇭",
        minLength: 8,
        maxLength: 8,
        placeholder: "36123456"
    },

    {
        name: "Oman",
        code: "+968",
        flag: "🇴🇲",
        minLength: 8,
        maxLength: 8,
        placeholder: "92123456"
    },

    {
        name: "Palestine",
        code: "+970",
        flag: "🇵🇸",
        minLength: 9,
        maxLength: 9,
        placeholder: "591234567"
    },

    {
        name: "Lebanon",
        code: "+961",
        flag: "🇱🇧",
        minLength: 7,
        maxLength: 8,
        placeholder: "71123456"
    },

    {
        name: "Iraq",
        code: "+964",
        flag: "🇮🇶",
        minLength: 10,
        maxLength: 10,
        placeholder: "7712345678"
    },

    {
        name: "Egypt",
        code: "+20",
        flag: "🇪🇬",
        minLength: 10,
        maxLength: 10,
        placeholder: "1012345678"
    },

    {
        name: "Syria",
        code: "+963",
        flag: "🇸🇾",
        minLength: 9,
        maxLength: 9,
        placeholder: "912345678"
    },

    {
        name: "Turkey",
        code: "+90",
        flag: "🇹🇷",
        minLength: 10,
        maxLength: 10,
        placeholder: "5012345678"
    },

    {
        name: "United States",
        code: "+1",
        flag: "🇺🇸",
        minLength: 10,
        maxLength: 10,
        placeholder: "2025550123"
    },

    {
        name: "Canada",
        code: "+1",
        flag: "🇨🇦",
        minLength: 10,
        maxLength: 10,
        placeholder: "4165550123"
    },

    {
        name: "United Kingdom",
        code: "+44",
        flag: "🇬🇧",
        minLength: 10,
        maxLength: 10,
        placeholder: "7700123456"
    },

    {
        name: "Germany",
        code: "+49",
        flag: "🇩🇪",
        minLength: 10,
        maxLength: 11,
        placeholder: "15123456789"
    },

    {
        name: "France",
        code: "+33",
        flag: "🇫🇷",
        minLength: 9,
        maxLength: 9,
        placeholder: "612345678"
    },

    {
        name: "Italy",
        code: "+39",
        flag: "🇮🇹",
        minLength: 9,
        maxLength: 10,
        placeholder: "3123456789"
    },

    {
        name: "Spain",
        code: "+34",
        flag: "🇪🇸",
        minLength: 9,
        maxLength: 9,
        placeholder: "612345678"
    }

];


let currentCountry =
    countries[0];


/* =========================================
   COUNTRY SELECTOR
========================================= */

function setupCountrySelector() {

    const button =
        document.getElementById(
            "country-button"
        );

    const dropdown =
        document.getElementById(
            "country-dropdown"
        );

    const search =
        document.getElementById(
            "country-search"
        );

    const phone =
        document.getElementById(
            "phone"
        );


    if (
        !button
        ||
        !dropdown
        ||
        !search
        ||
        !phone
    ) {
        return;
    }


    updatePhoneForCountry();

    renderCountries();


    phone.addEventListener(
        "input",
        () => {

            phone.value =
                phone.value.replace(
                    /\D/g,
                    ""
                );


            if (
                phone.value.length
                >
                currentCountry.maxLength
            ) {

                phone.value =
                    phone.value.slice(
                        0,
                        currentCountry.maxLength
                    );

            }

        }
    );


    button.addEventListener(
        "click",
        () => {

            dropdown.classList.toggle(
                "open"
            );


            if (
                dropdown.classList.contains(
                    "open"
                )
            ) {

                search.focus();

            }

        }
    );


    search.addEventListener(
        "input",
        () => {

            renderCountries(
                search.value
            );

        }
    );


    document.addEventListener(
        "click",
        event => {

            if (
                !event.target.closest(
                    ".country-select"
                )
            ) {

                dropdown.classList.remove(
                    "open"
                );

            }

        }
    );
}


/* =========================================
   RENDER COUNTRIES
========================================= */

function renderCountries(
    searchValue = ""
) {

    const list =
        document.getElementById(
            "country-list"
        );


    if (!list) return;


    const search =
        searchValue
            .trim()
            .toLowerCase();


    const filtered =
        countries.filter(
            country =>

                country.name
                    .toLowerCase()
                    .includes(search)

                ||

                country.code
                    .includes(search)

        );


    list.innerHTML = "";


    filtered.forEach(
        country => {

            const button =
                document.createElement(
                    "button"
                );


            button.type = "button";

            button.className =
                "country-option";


            button.innerHTML = `

                <span class="country-flag">
                    ${country.flag}
                </span>

                <span class="country-name">
                    ${country.name}
                </span>

                <span class="country-code">
                    ${country.code}
                </span>

            `;


            button.addEventListener(
                "click",
                () => {

                    currentCountry =
                        country;


                    updatePhoneForCountry();


                    document
                        .getElementById(
                            "country-dropdown"
                        )
                        .classList
                        .remove(
                            "open"
                        );


                    document
                        .getElementById(
                            "country-search"
                        )
                        .value = "";


                    renderCountries();

                }
            );


            list.appendChild(
                button
            );

        }
    );
}


/* =========================================
   UPDATE PHONE
========================================= */

function updatePhoneForCountry() {

    const flag =
        document.getElementById(
            "selected-flag"
        );

    const code =
        document.getElementById(
            "selected-code"
        );

    const phone =
        document.getElementById(
            "phone"
        );

    const hint =
        document.getElementById(
            "phone-hint"
        );


    if (flag) {
        flag.textContent =
            currentCountry.flag;
    }


    if (code) {
        code.textContent =
            currentCountry.code;
    }


    if (phone) {

        phone.value = "";

        phone.placeholder =
            currentCountry.placeholder;

        phone.maxLength =
            currentCountry.maxLength;

    }


    if (hint) {

        if (
            currentCountry.minLength
            ===
            currentCountry.maxLength
        ) {

            hint.textContent =
                `${currentCountry.name} phone number: ${currentCountry.minLength} digits`;

        } else {

            hint.textContent =
                `${currentCountry.name} phone number: ${currentCountry.minLength}-${currentCountry.maxLength} digits`;

        }

    }
}


/* =========================================
   MAJOR + OTHER
========================================= */

function setupMajorSelector() {

    const major =
        document.getElementById(
            "major"
        );

    const wrapper =
        document.getElementById(
            "other-major-wrapper"
        );

    const input =
        document.getElementById(
            "other-major"
        );


    if (
        !major
        ||
        !wrapper
        ||
        !input
    ) {
        return;
    }


    major.addEventListener(
        "change",
        () => {

            if (
                major.value === "Other"
            ) {

                wrapper.classList.add(
                    "show"
                );

                input.required = true;

                input.focus();

            } else {

                wrapper.classList.remove(
                    "show"
                );

                input.required = false;

                input.value = "";

            }

        }
    );
}


/* =========================================
   LOGIN
========================================= */

function setupLogin() {

    const form =
        document.getElementById(
            "login-form"
        );


    if (!form) return;


    form.addEventListener(
        "submit",
        async event => {

            event.preventDefault();

            clearAuthMessage();


            if (!form.checkValidity()) {

                form.reportValidity();

                return;

            }


            const email =
                document
                    .getElementById(
                        "email"
                    )
                    .value
                    .trim();


            const password =
                document
                    .getElementById(
                        "password"
                    )
                    .value;


            const button =
                form.querySelector(
                    "button[type='submit']"
                );


            setButtonLoading(
                button,
                true,
                "Logging in..."
            );


            try {

                const data =
                    await API.request(
                        "/api/auth/login",
                        {

                            method: "POST",

                            body:
                                JSON.stringify({
                                    email,
                                    password
                                })

                        }
                    );


                API.setToken(
                    data.token
                );


                localStorage.setItem(
                    "user",
                    JSON.stringify(
                        data.user
                    )
                );


                window.location.href =
                    "/courses";


            } catch (error) {

                showAuthMessage(
                    error.message,
                    "error"
                );


            } finally {

                setButtonLoading(
                    button,
                    false
                );

            }

        }
    );
}


/* =========================================
   REGISTER
========================================= */

function setupRegister() {

    const form =
        document.getElementById(
            "register-form"
        );


    if (!form) return;


    form.addEventListener(
        "submit",
        async event => {

            event.preventDefault();

            clearAuthMessage();


            if (!form.checkValidity()) {

                form.reportValidity();

                return;

            }


            /* EMAIL */

            const email =
                document
                    .getElementById(
                        "email"
                    )
                    .value
                    .trim();


            const emailPattern =
                /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;


            if (
                !emailPattern.test(
                    email
                )
            ) {

                showAuthMessage(
                    "Please enter a valid email address.",
                    "error"
                );

                return;

            }


            /* PASSWORD */

            const password =
                document
                    .getElementById(
                        "password"
                    )
                    .value;


            const passwordPattern =
                /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;


            if (
                !passwordPattern.test(
                    password
                )
            ) {

                showAuthMessage(
                    "Password must contain at least 8 characters, uppercase, lowercase, number and symbol.",
                    "error"
                );

                return;

            }


            /* AGE */

            const age =
                Number(
                    document
                        .getElementById(
                            "age"
                        )
                        .value
                );


            if (
                age < 12
                ||
                age > 70
            ) {

                showAuthMessage(
                    "Age must be between 12 and 70.",
                    "error"
                );

                return;

            }


            /* PHONE */

            const localPhone =
                document
                    .getElementById(
                        "phone"
                    )
                    .value
                    .replace(
                        /\D/g,
                        ""
                    );


            if (
                localPhone.length
                <
                currentCountry.minLength

                ||

                localPhone.length
                >
                currentCountry.maxLength
            ) {

                showAuthMessage(
                    `${currentCountry.name} phone number must contain ${
                        currentCountry.minLength ===
                        currentCountry.maxLength

                            ? currentCountry.minLength

                            : `${currentCountry.minLength}-${currentCountry.maxLength}`
                    } digits.`,
                    "error"
                );

                return;

            }


            const fullPhone =
                currentCountry.code
                +
                localPhone;


            /* MAJOR */

            const majorSelect =
                document.getElementById(
                    "major"
                );


            const otherMajor =
                document.getElementById(
                    "other-major"
                );


            let finalMajor;


            if (
                majorSelect.value
                === "Other"
            ) {

                finalMajor =
                    otherMajor.value.trim();


                if (!finalMajor) {

                    showAuthMessage(
                        "Please enter your major.",
                        "error"
                    );

                    return;

                }

            } else {

                finalMajor =
                    majorSelect.value;

            }


            /* SKILLS */

            const selectedSkills = [];


            document
                .querySelectorAll(
                    'input[name="skills"]:checked'
                )
                .forEach(
                    checkbox => {

                        const skillName =
                            checkbox.value;


                        const proficiency =
                            document.querySelector(
                                `[data-skill="${skillName}"]`
                            );


                        selectedSkills.push({

                            name:
                                skillName,

                            proficiency_level:
                                proficiency
                                    ? proficiency.value
                                    : "beginner"

                        });

                    }
                );


            /* REQUEST */

            const body = {
                first_name:
    document
        .getElementById(
            "first-name"
        )
        .value
        .trim(),

last_name:
    document
        .getElementById(
            "last-name"
        )
        .value
        .trim(),
        
                username:
                    document
                        .getElementById(
                            "username"
                        )
                        .value
                        .trim(),

                email:
                    email,

                password:
                    password,

                phone:
                    fullPhone,

                age:
                    age,

                major:
                    finalMajor,

                skills:
                    selectedSkills

            };


            const button =
                form.querySelector(
                    ".submit-button"
                );


            setButtonLoading(
                button,
                true,
                "Creating account..."
            );


            try {

                const data =
                    await API.request(
                        "/api/auth/register",
                        {

                            method: "POST",

                            body:
                                JSON.stringify(
                                    body
                                )

                        }
                    );


                API.setToken(
                    data.token
                );


                localStorage.setItem(
                    "user",
                    JSON.stringify(
                        data.user
                    )
                );


                showAuthMessage(
                    "Account created successfully!",
                    "success"
                );


                setTimeout(
                    () => {

                        window.location.href =
                            "/courses";

                    },
                    400
                );


            } catch (error) {

                showAuthMessage(
                    error.message,
                    "error"
                );


            } finally {

                setButtonLoading(
                    button,
                    false
                );

            }

        }
    );
}