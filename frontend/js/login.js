document.getElementById("loginForm").addEventListener(
    "submit",
    async event => {

        event.preventDefault();

        const message =
            document.getElementById("loginMessage");

        const button =
            document.getElementById("loginBtn");

        message.textContent = "";
        button.disabled = true;

        try {

            const result = await apiRequest("/auth/login", {
                method: "POST",

                body: JSON.stringify({
                    email:
                        document.getElementById("loginEmail").value.trim(),

                    password:
                        document.getElementById("loginPassword").value
                })
            });


            localStorage.setItem(
                "foodiehub_token",
                result.token
            );

            message.style.color = "green";
            message.textContent = "Login successful!";


            window.location.href = "menu.html";

        } catch (error) {

            message.style.color = "red";
            message.textContent = error.message;

        } finally {

            button.disabled = false;

        }
    }
);