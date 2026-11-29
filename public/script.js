(() => {
  const daylightStart = new Date(2026, 5, 1, 0, 0, 0, 0);
  const target = new Date(2027, 5, 1, 0, 0, 0, 0);
  const page = document.querySelector(".countdown-page");
  const countdownView = document.querySelector("#countdown-view");
  const countdown = document.querySelector("#countdown");
  const completeMessage = document.querySelector("#complete-message");
  const timezone = document.querySelector("#timezone");
  const values = Object.fromEntries(
    [...document.querySelectorAll("[data-unit]")].map((element) => [
      element.dataset.unit,
      element,
    ]),
  );

  const formatNumber = (value, length = 2) => String(value).padStart(length, "0");

  const getDateOverride = () => {
    const value = new URLSearchParams(window.location.search).get("date");
    if (!/^\d{8}$/.test(value ?? "")) return null;

    const year = Number(value.slice(0, 4));
    const month = Number(value.slice(4, 6)) - 1;
    const day = Number(value.slice(6, 8));
    const date = new Date(year, month, day, 0, 0, 0, 0);

    if (
      date.getFullYear() !== year ||
      date.getMonth() !== month ||
      date.getDate() !== day
    ) {
      return null;
    }

    return date;
  };

  const dateOverride = getDateOverride();
  const getNow = () => (dateOverride ? new Date(dateOverride.getTime()) : new Date());

  const updateDaylight = (now) => {
    const elapsed = now.getTime() - daylightStart.getTime();
    const duration = target.getTime() - daylightStart.getTime();
    const progress = Math.min(1, Math.max(0, elapsed / duration));
    const interpolate = (from, to) => from + (to - from) * progress;

    page.style.setProperty("--image-brightness", interpolate(0.86, 1.34).toFixed(3));
    page.style.setProperty("--image-saturation", interpolate(0.9, 1.08).toFixed(3));
    page.style.setProperty("--shade-top", interpolate(0.42, 0.06).toFixed(3));
    page.style.setProperty("--shade-middle", interpolate(0.6, 0.05).toFixed(3));
    page.style.setProperty("--shade-bottom", interpolate(0.76, 0.16).toFixed(3));
    page.style.setProperty("--sky-wash", interpolate(0, 0.2).toFixed(3));
    page.style.setProperty("--warm-wash", interpolate(0, 0.12).toFixed(3));
    page.style.setProperty("--vignette", interpolate(0.26, 0.08).toFixed(3));
  };

  const getRemaining = (now) => {
    let milliseconds = Math.max(0, target.getTime() - now.getTime());
    const days = Math.floor(milliseconds / 86_400_000);
    milliseconds %= 86_400_000;
    const hours = Math.floor(milliseconds / 3_600_000);
    milliseconds %= 3_600_000;
    const minutes = Math.floor(milliseconds / 60_000);
    const seconds = Math.floor((milliseconds % 60_000) / 1_000);

    return { days, hours, minutes, seconds };
  };

  let celebrationLoaded = false;
  const startCelebration = () => {
    if (celebrationLoaded) return;
    celebrationLoaded = true;
    const script = document.createElement("script");
    script.src = "/celebration.js";
    document.body.append(script);
  };

  const render = () => {
    const now = getNow();
    updateDaylight(now);

    if (now >= target) {
      countdownView.hidden = true;
      completeMessage.hidden = false;
      startCelebration();
      return;
    }

    const remaining = getRemaining(now);
    values.days.textContent = formatNumber(remaining.days, 3);
    values.hours.textContent = formatNumber(remaining.hours);
    values.minutes.textContent = formatNumber(remaining.minutes);
    values.seconds.textContent = formatNumber(remaining.seconds);
    countdown.setAttribute(
      "aria-label",
      `${remaining.days} days, ${remaining.hours} hours, ${remaining.minutes} minutes, and ${remaining.seconds} seconds remaining`,
    );

    if (!dateOverride) {
      window.setTimeout(render, 1_000 - (Date.now() % 1_000) + 20);
    }
  };

  try {
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    timezone.textContent = zone ? `Local time · ${zone.replaceAll("_", " ")}` : "Your local time";
  } catch {
    timezone.textContent = "Your local time";
  }

  render();
})();
