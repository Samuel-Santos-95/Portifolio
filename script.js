const form = document.getElementById("contact-form");
const statusEl = document.getElementById("form-status");

function setStatus(text, type) {
  statusEl.textContent = text;
  statusEl.className = "status " + (type || "");
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const data = Object.fromEntries(new FormData(form).entries());
  const button = form.querySelector("button[type='submit']");

  if (!data.name.trim() || !data.email.trim() || data.message.trim().length < 10) {
    setStatus("Please fill in all fields. The message needs at least 10 characters.", "error");
    return;
  }

  button.disabled = true;
  setStatus("Sending...");

  try {
    const response = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    if (!response.ok) throw new Error("Request failed");

    form.reset();
    setStatus("Thanks! Your message was sent.", "ok");
  } catch (err) {
    setStatus("Something went wrong. Please try again later.", "error");
  } finally {
    button.disabled = false;
  }
});
