document.addEventListener(
    "DOMContentLoaded",
    () => {

        setupMobileMenu();
        setupUserMenu();
        setupLogout();

    }
);


/* =========================================
   MOBILE MENU
========================================= */

function setupMobileMenu() {

    const button =
        document.getElementById(
            "menu-toggle"
        );

    const nav =
        document.getElementById(
            "main-nav"
        );

    if (!button || !nav) {
        return;
    }

    button.addEventListener(
        "click",
        event => {

            event.stopPropagation();

            nav.classList.toggle(
                "open"
            );

        }
    );
}


/* =========================================
   USER MENU
========================================= */

function setupUserMenu() {

    const userButton =
        document.querySelector(
            ".user-menu-button"
        );

    const dropdown =
        document.querySelector(
            ".user-dropdown"
        );

    if (!userButton || !dropdown) {
        return;
    }


    userButton.addEventListener(
        "click",
        event => {

            event.stopPropagation();

            dropdown.classList.toggle(
                "open"
            );

        }
    );


    dropdown.addEventListener(
        "click",
        event => {

            event.stopPropagation();

        }
    );


    document.addEventListener(
        "click",
        () => {

            dropdown.classList.remove(
                "open"
            );

        }
    );
}


/* =========================================
   LOGOUT
========================================= */

function setupLogout() {

    const button =
        document.getElementById(
            "logout-button"
        );

    if (!button) {
        return;
    }

    button.addEventListener(
        "click",
        () => {

            localStorage.removeItem(
                "token"
            );

            localStorage.removeItem(
                "user"
            );

            window.location.href =
                "/login";

        }
    );
}