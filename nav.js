document.addEventListener("DOMContentLoaded", function () {
  const nav = document.querySelector("nav");
  const navLinks = document.querySelector(".nav-links");
  const menuToggle = document.getElementById("menu-toggle");
  if (!nav || !navLinks || !(menuToggle instanceof HTMLButtonElement)) return;

  const isFrench = document.documentElement.lang.toLowerCase().startsWith("fr");
  const labels = isFrench
    ? { open: "Ouvrir le menu", close: "Fermer le menu" }
    : { open: "Open navigation menu", close: "Close navigation menu" };

  function setMenuOpen(open) {
    navLinks.classList.toggle("nav-open", open);
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? labels.close : labels.open);
    menuToggle.innerHTML = open
      ? '<i class="fas fa-times" aria-hidden="true"></i>'
      : '<i class="fas fa-bars" aria-hidden="true"></i>';
    if (!open) {
      navLinks.querySelectorAll(".dropdown-open").forEach(function (dropdown) {
        dropdown.classList.remove("dropdown-open");
        dropdown.querySelector(".dropdown-trigger").setAttribute("aria-expanded", "false");
      });
    }
  }

  menuToggle.addEventListener("click", function () {
    setMenuOpen(menuToggle.getAttribute("aria-expanded") !== "true");
  });

  navLinks.querySelectorAll(".dropdown").forEach(function (dropdown) {
    const trigger = dropdown.querySelector(".dropdown-trigger");
    const submenu = dropdown.querySelector(".dropdown-menu-box");
    if (!trigger || !submenu) return;

    trigger.setAttribute("aria-haspopup", "true");
    trigger.setAttribute("aria-expanded", "false");

    function setDropdownOpen(open) {
      dropdown.classList.toggle("dropdown-open", open);
      trigger.setAttribute("aria-expanded", String(open));
    }

    trigger.addEventListener("click", function (event) {
      if (window.matchMedia("(max-width: 900px)").matches &&
          trigger.getAttribute("aria-expanded") !== "true") {
        event.preventDefault();
        setDropdownOpen(true);
      }
    });

    dropdown.addEventListener("mouseenter", function () {
      if (!window.matchMedia("(max-width: 900px)").matches) setDropdownOpen(true);
    });
    dropdown.addEventListener("mouseleave", function () {
      if (!window.matchMedia("(max-width: 900px)").matches) setDropdownOpen(false);
    });
    dropdown.addEventListener("focusin", function () { setDropdownOpen(true); });
    dropdown.addEventListener("focusout", function (event) {
      if (!dropdown.contains(event.relatedTarget)) setDropdownOpen(false);
    });
  });

  navLinks.addEventListener("click", function (event) {
    const link = event.target.closest("a");
    if (link && !link.classList.contains("dropdown-trigger")) {
      setMenuOpen(false);
    }
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      setMenuOpen(false);
      menuToggle.focus();
    }
  });

  document.addEventListener("click", function (event) {
    if (!nav.contains(event.target)) setMenuOpen(false);
  });
});
