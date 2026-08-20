/**
 * InnovateUS registration form — submission handler.
 *
 * Field names below were confirmed against the live cw_intake schema via
 * GET /fields/cw_intake (see README "Directus schema" section for the
 * verification steps and raw response).
 *
 * Reads Directus connection details from window.DIRECTUS_CONFIG, defined in
 * config.js (gitignored — see config.example.js for the shape).
 */

(function () {
  const form = document.getElementById("registration-form");
  const submitBtn = document.getElementById("submit-btn");
  const statusEl = document.getElementById("form-status");

  const firstName = document.getElementById("firstName");
  const lastName = document.getElementById("lastName");
  const email = document.getElementById("email");
  const country = document.getElementById("country");
  const state = document.getElementById("state");
  const stateField = document.getElementById("stateField");
  const govOrg = document.getElementById("govOrg");
  const govLevel = document.getElementById("govLevel");
  const govLevelField = document.getElementById("govLevelField");
  const newsletterOptIn = document.getElementById("newsletterOptIn");

  const requiredSelects = { country, govOrg };
  const requiredInputs = { firstName, lastName, email };

  // Show/hide State based on Country
  country.addEventListener("change", function () {
    stateField.style.display = country.value === "United States" ? "" : "none";
    if (country.value !== "United States") state.value = "";
  });

  // Show/hide government level based on the gov_org answer
  govOrg.addEventListener("change", function () {
    govLevelField.style.display = govOrg.value === "Yes" ? "" : "none";
    if (govOrg.value !== "Yes") govLevel.value = "";
  });

  function setStatus(message, type) {
    statusEl.textContent = message;
    statusEl.className = "form-status" + (type ? " " + type : "");
  }

  function clearFieldErrors() {
    Object.values(requiredInputs).forEach((el) => el.classList.remove("invalid"));
    Object.values(requiredSelects).forEach((el) => el.classList.remove("invalid"));
  }

  function getSelectedWorkshopSeries() {
    return Array.from(
      document.querySelectorAll('input[name="workshopSeries"]:checked')
    ).map((el) => el.value);
  }

  function validate() {
    clearFieldErrors();
    let firstInvalid = null;
    let ok = true;

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!firstName.value.trim()) {
      firstName.classList.add("invalid");
      firstInvalid = firstInvalid || firstName;
      ok = false;
    }
    if (!lastName.value.trim()) {
      lastName.classList.add("invalid");
      firstInvalid = firstInvalid || lastName;
      ok = false;
    }
    if (!emailPattern.test(email.value.trim())) {
      email.classList.add("invalid");
      firstInvalid = firstInvalid || email;
      ok = false;
    }
    if (!country.value) {
      country.classList.add("invalid");
      firstInvalid = firstInvalid || country;
      ok = false;
    }
    if (!govOrg.value) {
      govOrg.classList.add("invalid");
      firstInvalid = firstInvalid || govOrg;
      ok = false;
    }
    if (getSelectedWorkshopSeries().length === 0) {
      ok = false;
      setStatus("Please select at least one workshop series.", "error");
    }

    if (!ok && firstInvalid) {
      firstInvalid.focus();
    }
    return ok;
  }

  function getWorkshopIdFromUrl() {
    const params = new URLSearchParams(window.location.search);
    return params.get("workshop") || undefined;
  }

  function buildPayload() {
    const payload = {
      first_name: firstName.value.trim(),
      last_name: lastName.value.trim(),
      email: email.value.trim(),
      country: country.value,
      gov_org: govOrg.value,
      workshop_series: getSelectedWorkshopSeries().join(", "),
      newsletter: newsletterOptIn.checked,
    };

    if (country.value === "United States" && state.value.trim()) {
      payload.state = state.value.trim();
    }
    if (govOrg.value === "Yes" && govLevel.value) {
      payload.gov_level = govLevel.value;
    }
    const workshopId = getWorkshopIdFromUrl();
    if (workshopId) {
      payload.workshops = workshopId;
    }
    if (newsletterOptIn.checked) {
      payload.consent_at = new Date().toISOString();
    }

    return payload;
  }

  async function submitToDirectus(payload) {
    const config = window.DIRECTUS_CONFIG;
    if (!config || !config.baseUrl || !config.collection || !config.token) {
      throw new Error(
        "Directus is not configured. Copy config.example.js to config.js and fill in your credentials."
      );
    }

    const url = `${config.baseUrl.replace(/\/$/, "")}/items/${config.collection}`;

    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${config.token}`,
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      let detail = "";
      try {
        const errBody = await response.json();
        detail = errBody?.errors?.[0]?.message || "";
      } catch (_) {
        /* response body wasn't JSON */
      }
      throw new Error(
        `Directus responded with ${response.status}${detail ? ": " + detail : ""}`
      );
    }

    return response.json();
  }

  form.addEventListener("submit", async function (e) {
    e.preventDefault();
    setStatus("", "");

    if (!validate()) {
      if (!statusEl.textContent) {
        setStatus("Please fill in all required fields correctly.", "error");
      }
      return;
    }

    const payload = buildPayload();

    submitBtn.disabled = true;
    submitBtn.textContent = "Registering…";

    try {
      await submitToDirectus(payload);
      setStatus("You're registered! Check your inbox for confirmation details.", "success");
      form.reset();
      stateField.style.display = "none";
      govLevelField.style.display = "none";
    } catch (err) {
      console.error("Registration submission failed:", err);
      setStatus(err.message || "Something went wrong. Please try again.", "error");
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = "Register";
    }
  });
})();
