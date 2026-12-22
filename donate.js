document.addEventListener("DOMContentLoaded", function () {
  const isFrench = document.documentElement.lang.toLowerCase().startsWith("fr");
  const amountInput = document.getElementById("custom-amount");
  const designation = document.getElementById("designation");
  const summary = document.getElementById("giving-summary");
  const commentToggle = document.getElementById("leave-comment");
  const commentGroup = document.querySelector(".comment-group");
  const commentInput = document.getElementById("giving-comment");
  const status = document.querySelector(".donation-status");
  const nextButton = document.querySelector(".donation-next-btn");
  const frequencyButtons = Array.from(document.querySelectorAll(".freq-btn"));
  const presets = Array.from(document.querySelectorAll(".matrix-btn"));
  const config = typeof IRM_CONFIG === "undefined" ? null : IRM_CONFIG;
  const paymentLinks = config && config.paymentLinks ? config.paymentLinks : {};
  const fallbackBase = isFrench
    ? (config && config.fallbackGivingLinkFr ? config.fallbackGivingLinkFr : "Contact-fr.html")
    : (config && config.fallbackGivingLink ? config.fallbackGivingLink : "Contact.html");
  const givingSubject = isFrench
    ? "Demande d'instructions de don"
    : "Giving instructions request";
  const fallbackLink = fallbackBase + (fallbackBase.includes("?") ? "&" : "?")
    + "subject=" + encodeURIComponent(givingSubject);
  const paymentKeyByDesignation = {
    tithe: "tithes",
    missions: "missions",
    relief: "relief"
  };
  const paymentCards = Array.from(document.querySelectorAll(".channel-card"));

  function getHostedPaymentLink(key) {
    const link = key && paymentLinks[key] ? String(paymentLinks[key]).trim() : "";
    return /^https:\/\/[^\s]+$/i.test(link) ? link : "";
  }

  function hasConfiguredPaymentLink(key) {
    return Boolean(getHostedPaymentLink(key));
  }

  function updateGivingCards() {
    const selectedKey = designation ? paymentKeyByDesignation[designation.value] || "" : "";
    if (summary && designation && designation.value) {
      const summaryDesignation = summary.querySelector('[data-summary="designation"]');
      if (summaryDesignation) {
        summaryDesignation.textContent = designation.options[designation.selectedIndex].textContent.trim();
      }
    }

    paymentCards.forEach(function (card) {
      const button = card.querySelector(".giving-payment-link");
      const key = button ? button.getAttribute("data-giving-key") : "";
      const note = card.querySelector("[data-giving-note]");
      card.hidden = Boolean(designation && designation.value) && key !== selectedKey;
      if (note) {
        note.textContent = isFrench
          ? (hasConfiguredPaymentLink(key)
            ? "Saisissez votre montant sur la page de paiement sécurisée."
            : "Votre montant sera saisi sur la page de paiement sécurisée lorsqu'elle sera disponible. Pour l'instant, contactez-nous afin de demander les instructions.")
          : (hasConfiguredPaymentLink(key)
            ? "Enter your donation amount on the secure payment page."
            : "Your amount will be entered on the secure payment page when one is available. For now, use Contact to request instructions.");
      }
    });

    const summaryNote = summary && summary.querySelector("[data-giving-summary-note]");
    if (summaryNote) {
      summaryNote.textContent = hasConfiguredPaymentLink(selectedKey)
        ? (isFrench
          ? "Ce récapitulatif est fourni à titre indicatif. Saisissez votre montant sur la page de paiement sécurisée."
          : "This summary is for reference only. Enter your amount on the secure payment page.")
        : (isFrench
          ? "Votre montant n'est qu'un récapitulatif. Aucun lien de paiement sécurisé n'est configuré pour le moment ; lorsqu'un lien sera disponible, saisissez-y votre montant. Pour l'instant, contactez-nous afin de demander les instructions."
          : "Your amount is only a summary. No secure payment link is configured yet; when one is available, enter your amount there. For now, use Contact to request instructions.");
    }
  }

  frequencyButtons.forEach(function (button) {
    button.setAttribute("aria-pressed", String(button.classList.contains("active")));
    button.addEventListener("click", function () {
      frequencyButtons.forEach(function (item) {
        item.classList.remove("active");
        item.setAttribute("aria-pressed", "false");
      });
      button.classList.add("active");
      button.setAttribute("aria-pressed", "true");
    });
  });

  presets.forEach(function (button) {
    button.addEventListener("click", function () {
      presets.forEach(function (item) {
        item.classList.remove("selected");
      });
      button.classList.add("selected");
      if (amountInput) amountInput.value = button.textContent.replace("$", "").trim();
    });
  });

  if (amountInput) {
    amountInput.addEventListener("input", function () {
      presets.forEach(function (item) {
        item.classList.remove("selected");
      });
    });
  }

  if (commentToggle && commentGroup) {
    commentToggle.addEventListener("change", function () {
      commentGroup.hidden = !commentToggle.checked;
      if (!commentToggle.checked && commentInput) commentInput.value = "";
      if (commentInput) commentInput.focus();
    });
  }

  if (designation) designation.addEventListener("change", updateGivingCards);

  function showValidation(message) {
    if (status) status.textContent = message;
  }

  if (nextButton && amountInput && designation && summary) {
    nextButton.addEventListener("click", function () {
      const amount = Number(amountInput.value);
      if (!Number.isFinite(amount) || amount <= 0) {
        showValidation(isFrench
          ? "Saisissez un montant supérieur à zéro."
          : "Enter an amount greater than zero.");
        amountInput.focus();
        return;
      }
      if (!designation.value) {
        showValidation(isFrench
          ? "Choisissez une attribution pour votre don."
          : "Choose a designation for your gift.");
        designation.focus();
        return;
      }

      const activeFrequency = document.querySelector(".freq-btn.active");
      const frequencyText = activeFrequency ? activeFrequency.textContent.trim() : "";
      summary.querySelector('[data-summary="amount"]').textContent = "$" + amount.toFixed(2);
      summary.querySelector('[data-summary="frequency"]').textContent = frequencyText;
      summary.querySelector('[data-summary="designation"]').textContent =
        designation.options[designation.selectedIndex].textContent.trim();

      const comment = commentToggle?.checked && commentInput ? commentInput.value.trim() : "";
      const commentSummary = summary.querySelector("[data-comment-summary]");
      if (commentSummary) commentSummary.hidden = !comment;
      summary.querySelector('[data-summary="comment"]').textContent = comment;
      updateGivingCards();
      summary.hidden = false;
      showValidation(isFrench
        ? "Votre récapitulatif est prêt. Choisissez un moyen de paiement ci-dessous."
        : "Your summary is ready. Choose a payment option below.");
      summary.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  const buttonLabels = isFrench
    ? {
        tithes: "Donner pour les dîmes et offrandes",
        missions: "Donner pour les missions",
        relief: "Donner pour l'aide communautaire"
      }
    : {
        tithes: "Give to Tithes & Offerings",
        missions: "Give to Missions",
        relief: "Give to Community Relief"
      };

  document.querySelectorAll(".giving-payment-link").forEach(function (button) {
    const key = button.getAttribute("data-giving-key");
    const link = getHostedPaymentLink(key);
    if (link) {
      button.href = link;
      button.textContent = buttonLabels[key] || (isFrench ? "Continuer vers le paiement" : "Continue to payment");
      button.target = "_blank";
      button.rel = "noopener noreferrer";
      return;
    }

    button.href = fallbackLink;
    button.textContent = isFrench
      ? "Demander les instructions pour donner"
      : "Request giving instructions";
    button.removeAttribute("target");
    button.removeAttribute("rel");
  });

  updateGivingCards();
});
