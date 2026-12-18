const form = document.querySelector("#login");
const message = form.querySelector(".message");

form.onsubmit = async event => {
  event.preventDefault(); // stay on this page
  const button = form.querySelector("button");
  button.disabled = true;
  message.textContent = "";
  message.className = "message error";
  try {
    const answer = await fetch("/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: form.username.value, password: form.password.value }),
    });
    const data = await answer.json();
    if (answer.ok) return location.replace("/admin/dashboard");
    message.textContent = data.error;
  } catch (error) {
    message.textContent = "No connection. Please try again.";
  }
  button.disabled = false;
};
