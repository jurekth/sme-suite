(function () {
  function getConfig() {
    return window.__SME_FORMS__ || {};
  }

  function getFormId(form) {
    return form.dataset.formId || form.dataset.smeFormId || "";
  }

  function getEndpoint(form) {
    var explicitEndpoint = form.dataset.endpoint;
    if (explicitEndpoint) return explicitEndpoint;

    var apiBaseUrl = getConfig().apiBaseUrl || "http://localhost:3000";
    var formId = getFormId(form);
    if (!formId) return "";

    return apiBaseUrl.replace(/\/$/, "") + "/api/public/forms/" + encodeURIComponent(formId) + "/submissions";
  }

  function getValues(form) {
    var values = {};
    var fields = form.querySelectorAll("input[name], textarea[name], select[name]");

    fields.forEach(function (field) {
      var name = field.name;
      if (!name || name.charAt(0) === "_") return;

      if (field.type === "checkbox") {
        values[name] = field.checked;
        return;
      }

      values[name] = field.value;
    });

    return values;
  }

  function setMessage(form, text, status) {
    var message = form.querySelector("[data-sme-form-message]");
    if (!message) return;

    message.hidden = false;
    message.textContent = text;
    message.dataset.status = status;
  }

  function setSubmitting(form, submitting) {
    form.dataset.submitting = submitting ? "true" : "false";

    form.querySelectorAll("button, input, textarea, select").forEach(function (control) {
      control.disabled = submitting;
    });
  }

  document.addEventListener("submit", function (event) {
    var form = event.target.closest && event.target.closest("form[data-sme-form]");
    if (!form) return;

    event.preventDefault();

    var endpoint = getEndpoint(form);
    var formId = getFormId(form);
    if (!endpoint || !formId) {
      setMessage(form, "This form is not ready yet.", "error");
      return;
    }

    setSubmitting(form, true);
    setMessage(form, "", "pending");

    fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json",
      },
      body: JSON.stringify({
        formId: formId,
        values: getValues(form),
        pageUrl: window.location.href,
      }),
    })
      .then(function (response) {
        if (!response.ok) throw new Error("Form submission failed");
        return response.json().catch(function () {
          return {};
        });
      })
      .then(function (body) {
        form.reset();
        setMessage(form, body.message || "Thanks, your message was sent.", "success");
      })
      .catch(function () {
        setMessage(form, "Something went wrong. Please try again.", "error");
      })
      .finally(function () {
        setSubmitting(form, false);
      });
  });
})();
