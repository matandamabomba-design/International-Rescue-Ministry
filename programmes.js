document.addEventListener("DOMContentLoaded", function () {
  const isFrench = document.documentElement.lang.toLowerCase().startsWith("fr");
  const visitorTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;

  function dateParts(date, timeZone) {
    const parts = new Intl.DateTimeFormat("en", {
      timeZone: timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit"
    }).formatToParts(date);
    return Object.fromEntries(parts.map(function (part) {
      return [part.type, part.value];
    }));
  }

  function zonedDate(year, month, day, hour, minute, timeZone) {
    const desiredUtc = Date.UTC(year, month - 1, day, hour, minute);
    let candidate = desiredUtc;
    for (let attempt = 0; attempt < 3; attempt += 1) {
      const parts = dateParts(new Date(candidate), timeZone);
      const renderedUtc = Date.UTC(
        Number(parts.year),
        Number(parts.month) - 1,
        Number(parts.day),
        Number(new Intl.DateTimeFormat("en", {
          timeZone: timeZone,
          hour: "2-digit",
          hourCycle: "h23"
        }).format(new Date(candidate))),
        Number(new Intl.DateTimeFormat("en", {
          timeZone: timeZone,
          minute: "2-digit"
        }).format(new Date(candidate)))
      );
      candidate += desiredUtc - renderedUtc;
    }
    return new Date(candidate);
  }

  function timeLabel(date, timeZone) {
    return new Intl.DateTimeFormat(isFrench ? "fr-FR" : "en-US", {
      timeZone: timeZone,
      hour: "numeric",
      minute: "2-digit",
      timeZoneName: "short"
    }).format(date);
  }

  document.querySelectorAll(".card-time-tag[data-schedule-start]").forEach(function (element) {
    const sourceZone = element.dataset.timeZone;
    const [startHour, startMinute] = element.dataset.scheduleStart.split(":").map(Number);
    const [endHour, endMinute] = element.dataset.scheduleEnd.split(":").map(Number);
    const sourceNowParts = dateParts(new Date(), sourceZone);
    let year = Number(sourceNowParts.year);
    let month = Number(sourceNowParts.month);
    let day = Number(sourceNowParts.day);

    if (element.dataset.weeklyDay === "sunday") {
      const weekday = new Intl.DateTimeFormat("en-US", {
        timeZone: sourceZone,
        weekday: "short"
      }).format(new Date());
      const dayOffset = (7 - ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(weekday)) % 7;
      const nextSunday = new Date(Date.UTC(year, month - 1, day + dayOffset));
      year = nextSunday.getUTCFullYear();
      month = nextSunday.getUTCMonth() + 1;
      day = nextSunday.getUTCDate();
    }

    const start = zonedDate(year, month, day, startHour, startMinute, sourceZone);
    let endDate = new Date(Date.UTC(year, month - 1, day));
    if (endHour < startHour || (endHour === startHour && endMinute <= startMinute)) {
      endDate.setUTCDate(endDate.getUTCDate() + 1);
    }
    const endParts = {
      year: endDate.getUTCFullYear(),
      month: endDate.getUTCMonth() + 1,
      day: endDate.getUTCDate()
    };
    const end = zonedDate(endParts.year, endParts.month, endParts.day, endHour, endMinute, sourceZone);

    const source = timeLabel(start, sourceZone) + "–" + timeLabel(end, sourceZone);
    const kinshasa = timeLabel(start, "Africa/Kinshasa") + "–" +
      timeLabel(end, "Africa/Kinshasa");
    const local = timeLabel(start, visitorTimeZone) + "–" +
      timeLabel(end, visitorTimeZone);
    const labels = isFrench
      ? "Source (" + sourceZone + ") : " + source + " | Kinshasa (Africa/Kinshasa) : " + kinshasa +
        " | Votre heure locale (" + visitorTimeZone + ") : " + local
      : "Source (" + sourceZone + "): " + source + " | Kinshasa (Africa/Kinshasa): " + kinshasa +
        " | Your local time (" + visitorTimeZone + "): " + local;
    element.textContent = labels;
  });
});
