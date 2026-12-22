document.addEventListener("DOMContentLoaded", function () {
  const form = document.getElementById("contact-form");
  if (!form) return;

  const status = form.querySelector(".form-status");
  const isFrench = document.documentElement.lang.toLowerCase().startsWith("fr");
  const subjectInput = form.querySelector("#subject");
  const requestedSubject = new URLSearchParams(window.location.search).get("subject");
  const approvedSubject = isFrench
    ? "Demande d'instructions de don"
    : "Giving instructions request";
  if (subjectInput && requestedSubject === approvedSubject && !subjectInput.value) {
    subjectInput.value = approvedSubject;
  }

  form.addEventListener("submit", function (event) {
    if (form.checkValidity()) return;
    event.preventDefault();
    if (status) {
      status.textContent = isFrench
        ? "Veuillez vérifier les champs obligatoires et votre adresse e-mail."
        : "Please check the required fields and your email address.";
    }
    form.querySelector(":invalid")?.focus();
  });
});
