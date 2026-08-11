const API = {

    getToken() {
        return localStorage.getItem("token");
    },

    setToken(token) {
        localStorage.setItem("token", token);
    },

    removeToken() {
        localStorage.removeItem("token");
    },

    async request(
        url,
        options = {},
        retries = 2
    ) {

        const token = this.getToken();

        const headers = {
            "Content-Type": "application/json",
            ...(options.headers || {})
        };

        if (token) {
            headers["Authorization"] =
                `Bearer ${token}`;
        }

        try {

            const response = await fetch(
                url,
                {
                    ...options,
                    headers
                }
            );

            if (response.status === 401) {

                this.removeToken();

                window.location.href =
                    "/login";

                throw new Error(
                    "Session expired"
                );
            }

            if (
                response.status >= 500
                &&
                retries > 0
            ) {

                await new Promise(
                    resolve =>
                        setTimeout(
                            resolve,
                            600
                        )
                );

                return this.request(
                    url,
                    options,
                    retries - 1
                );
            }

            const data =
                await response.json();

            if (!response.ok) {

                throw new Error(
                    data.error
                    ||
                    "Request failed"
                );
            }

            return data;

        } catch (error) {

            if (
                retries > 0
                &&
                error.name === "TypeError"
            ) {

                await new Promise(
                    resolve =>
                        setTimeout(
                            resolve,
                            600
                        )
                );

                return this.request(
                    url,
                    options,
                    retries - 1
                );
            }

            throw error;
        }
    }
};
