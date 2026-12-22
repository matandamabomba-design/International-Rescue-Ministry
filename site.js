document.addEventListener("DOMContentLoaded", function () {
  const menuToggle = document.getElementById("menu-toggle");
  const primaryNav = document.getElementById("primary-nav");
  const menuLabel = menuToggle ? menuToggle.querySelector(".visually-hidden") : null;

  function setMenuOpen(open) {
    if (!menuToggle || !primaryNav || !menuLabel) return;
    primaryNav.classList.toggle("is-open", open);
    menuToggle.setAttribute("aria-expanded", String(open));
    menuLabel.textContent = open
      ? document.documentElement.lang === "fr" ? "Fermer le menu" : "Close navigation menu"
      : document.documentElement.lang === "fr" ? "Ouvrir le menu" : "Open navigation menu";
  }

  if (menuToggle && primaryNav) {
    menuToggle.addEventListener("click", function () {
      setMenuOpen(menuToggle.getAttribute("aria-expanded") !== "true");
    });

    primaryNav.addEventListener("click", function (event) {
      if (event.target instanceof Element && event.target.closest("a")) setMenuOpen(false);
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
        setMenuOpen(false);
        menuToggle.focus();
      }
    });

    document.addEventListener("click", function (event) {
      if (event.target instanceof Node &&
          !primaryNav.contains(event.target) &&
          !menuToggle.contains(event.target)) {
        setMenuOpen(false);
      }
    });

    const desktopNav = window.matchMedia("(min-width: 781px)");
    if (desktopNav.addEventListener) {
      desktopNav.addEventListener("change", function (event) {
        if (event.matches) setMenuOpen(false);
      });
    } else {
      desktopNav.addListener(function (event) {
        if (event.matches) setMenuOpen(false);
      });
    }
  }

  const language = document.documentElement.lang === "fr" ? "fr" : undefined;
  const localTimeFormat = new Intl.DateTimeFormat(language, {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZoneName: "short"
  });
  const visitorTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const localTimeElements = document.querySelectorAll("[data-local-clock]");
  const localSchedule = document.getElementById("local-prayer-list");
  const localZoneLabel = document.getElementById("local-page-zone");

  if (localZoneLabel && visitorTimeZone) {
    localZoneLabel.textContent = document.documentElement.lang === "fr"
      ? "Votre fuseau horaire : " + visitorTimeZone
      : "Your time zone: " + visitorTimeZone;
  }

  function updateClocks(now) {
    localTimeElements.forEach(function (element) {
      element.dateTime = now.toISOString();
      element.textContent = localTimeFormat.format(now);
    });
  }

  if (localTimeElements.length > 0) updateClocks(new Date());

  if (localSchedule && visitorTimeZone) {
    const prayerWindows = [
      { zone: "Africa/Kinshasa", weekdays: [1, 2, 3, 4, 5, 6], startHour: 11, endHour: 13 },
      { zone: "Africa/Kinshasa", weekdays: [1, 2, 3, 4, 5, 6], startHour: 17, endHour: 19 },
      { zone: "Africa/Kinshasa", weekdays: [1, 2, 3, 4, 5, 6], startHour: 23, endHour: 1 },
      { zone: "America/New_York", weekdays: [0], startHour: 10, endHour: 11 }
    ];
    const zoneDateFormatters = new Map();
    const localEventFormat = new Intl.DateTimeFormat(language, {
      weekday: "short",
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
      timeZone: visitorTimeZone,
      timeZoneName: "short"
    });

    function getDateParts(date, timeZone) {
      let formatter = zoneDateFormatters.get(timeZone);
      if (!formatter) {
        formatter = new Intl.DateTimeFormat("en-US", {
          timeZone: timeZone,
          year: "numeric",
          month: "2-digit",
          day: "2-digit"
        });
        zoneDateFormatters.set(timeZone, formatter);
      }
      const parts = Object.fromEntries(formatter.formatToParts(date)
        .filter(function (part) { return part.type !== "literal"; })
        .map(function (part) { return [part.type, Number(part.value)]; }));
      return { year: parts.year, month: parts.month, day: parts.day };
    }

    function addCalendarDays(dateParts, days) {
      const date = new Date(Date.UTC(dateParts.year, dateParts.month - 1, dateParts.day + days));
      return {
        year: date.getUTCFullYear(),
        month: date.getUTCMonth() + 1,
        day: date.getUTCDate()
      };
    }

    function wallTimeToInstant(dateParts, hour, minute, timeZone) {
      const target = Date.UTC(dateParts.year, dateParts.month - 1, dateParts.day, hour, minute);
      let instant = target;
      const formatter = new Intl.DateTimeFormat("en-US", {
        timeZone: timeZone,
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23"
      });

      for (let attempt = 0; attempt < 4; attempt += 1) {
        const parts = Object.fromEntries(formatter.formatToParts(new Date(instant))
          .filter(function (part) { return part.type !== "literal"; })
          .map(function (part) { return [part.type, Number(part.value)]; }));
        const represented = Date.UTC(
          parts.year,
          parts.month - 1,
          parts.day,
          parts.hour,
          parts.minute
        );
        const correction = target - represented;
        instant += correction;
        if (correction === 0) break;
      }

      return new Date(instant);
    }

    function createScheduleItem(event) {
      const item = document.createElement("li");
      const range = document.createElement("span");
      const start = document.createElement("time");
      const separator = document.createTextNode(" – ");
      const end = document.createElement("time");
      const origin = document.createElement("span");

      range.className = "schedule-range";
      start.dateTime = event.start.toISOString();
      start.textContent = localEventFormat.format(event.start);
      end.dateTime = event.end.toISOString();
      end.textContent = localEventFormat.format(event.end);
      origin.className = "schedule-origin";
      origin.textContent = document.documentElement.lang === "fr"
        ? "Prière depuis " + event.zone
        : "Prayer from " + event.zone;

      range.append(start, separator, end);
      item.append(range, origin);
      return item;
    }

    function renderLocalSchedule(now) {
      const endOfWindow = now.getTime() + 7 * 24 * 60 * 60 * 1000;
      const events = [];
      const datesByZone = new Map();

      prayerWindows.forEach(function (window) {
        if (!datesByZone.has(window.zone)) {
          datesByZone.set(window.zone, getDateParts(now, window.zone));
        }
      });

      prayerWindows.forEach(function (window) {
        const firstDate = datesByZone.get(window.zone);
        for (let offset = 0; offset <= 8; offset += 1) {
          const dateParts = addCalendarDays(firstDate, offset);
          const weekday = new Date(Date.UTC(dateParts.year, dateParts.month - 1, dateParts.day)).getUTCDay();
          if (!window.weekdays.includes(weekday)) continue;

          const start = wallTimeToInstant(dateParts, window.startHour, 0, window.zone);
          const endDate = window.endHour <= window.startHour
            ? addCalendarDays(dateParts, 1)
            : dateParts;
          const end = wallTimeToInstant(endDate, window.endHour, 0, window.zone);
          if (start.getTime() >= now.getTime() && start.getTime() < endOfWindow) {
            events.push({ start: start, end: end, zone: window.zone });
          }
        }
      });

      events.sort(function (left, right) {
        return left.start.getTime() - right.start.getTime();
      });

      localSchedule.replaceChildren();
      if (events.length === 0) {
        const item = document.createElement("li");
        item.textContent = document.documentElement.lang === "fr"
          ? "Aucune réunion à venir n'est disponible."
          : "No upcoming prayer gatherings are available.";
        localSchedule.append(item);
        return;
      }

      events.forEach(function (event) {
        localSchedule.append(createScheduleItem(event));
      });
    }

    renderLocalSchedule(new Date());
    window.setInterval(function () {
      const now = new Date();
      updateClocks(now);
      renderLocalSchedule(now);
    }, 60000);
  } else if (localTimeElements.length > 0) {
    window.setInterval(function () {
      updateClocks(new Date());
    }, 30000);
  }
});
