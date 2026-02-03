// ===============================
// Form handling for resources page
// ===============================

// -------------- Helpers --------------
function $(id) {
  return document.getElementById(id);
}

function logSection(title, data) {
  console.group(title);
  console.log(data);
  console.groupEnd();
}

// -------------- Validation --------------
function isValidText(value) {
  return value.trim().length >= 3; 
}

function updateFieldState(input, isValid) {
  input.style.borderColor = isValid ? "green" : "red";
}

// -------------- Form wiring --------------
document.addEventListener("DOMContentLoaded", () => {
  const form = $("resourceForm");
  if (!form) {
    console.warn('resourceForm not found. Ensure the form has id="resourceForm".');
    return;
  }

  const nameInput = $("resourceName");
  const descInput = $("resourceDescription");
  const createBtn = $("createResourceBtn");

  function validateForm() {
    const nameValid = isValidText(nameInput.value);
    const descValid = isValidText(descInput.value);

    updateFieldState(nameInput, nameValid);
    updateFieldState(descInput, descValid);

    createBtn.disabled = !(nameValid && descValid);
  }

  nameInput.addEventListener("input", validateForm);
  descInput.addEventListener("input", validateForm);

  validateForm();

  // -------------- Submit handling --------------
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const submitter = event.submitter;
    const actionValue = submitter && submitter.value ? submitter.value : "create";

    const payload = {
      action: actionValue,
      resourceName: nameInput.value.trim(),
      resourceDescription: descInput.value.trim(),
      resourceAvailable: ($("resourceAvailable")?.value ?? "").trim(),
      resourcePrice: ($("resourcePrice")?.value ?? "").trim(),
      resourcePriceUnit: ($("resourcePriceUnit")?.value ?? "").trim()
    };

    if (!isValidText(payload.resourceName) || !isValidText(payload.resourceDescription)) {
      alert("Resource Name і Description мають містити щонайменше 3 символи.");
      return; 
    }

    logSection("Sending payload to httpbin.org/post", payload);

    try {
      const response = await fetch("https://httpbin.org/post", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        const text = await response.text().catch(() => "");
        throw new Error(`HTTP ${response.status} ${response.statusText}\n${text}`);
      }

      const data = await response.json();

      console.group("Response from httpbin.org");
      console.log("Status:", response.status);
      console.log("URL:", data.url);
      console.log("You sent (echo):", data.json);
      console.log("Headers (echoed):", data.headers);
      console.groupEnd();

      alert("Resource successfully sent!");

    } catch (err) {
      console.error("POST error:", err);
      alert("Помилка при відправці на сервер. Перевірте консоль.");
    }
  });
});
