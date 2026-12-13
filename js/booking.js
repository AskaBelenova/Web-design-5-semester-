// Запись на занятие: счётчик мест и экран подтверждения. Практическая работа 8
(function () {
  "use strict";

  const PRICE_PER_PLACE = 3500;
  const MIN_PLACES = 1, MAX_PLACES = 6;

  const form = document.getElementById("booking-form");
  if (!form) return;

  let quantity = 1;

  const quantityOutput = document.getElementById("qty");
  const placesSpan     = document.getElementById("seats");
  const placeWordSpan  = document.getElementById("seats-word");
  const totalAmount    = document.getElementById("total");

  function plural(number, oneForm, fewForm, manyForm) {
    const lastDigit = number % 10;
    const lastTwoDigits = number % 100;
    if (lastDigit === 1 && lastTwoDigits !== 11) return oneForm;
    if (lastDigit >= 2 && lastDigit <= 4 && (lastTwoDigits < 10 || lastTwoDigits >= 20)) return fewForm;
    return manyForm;
  }

  function render() {
    quantityOutput.textContent = quantity;
    placesSpan.textContent     = quantity;
    placeWordSpan.textContent  = plural(quantity, "место", "места", "мест");
    totalAmount.textContent    = (PRICE_PER_PLACE * quantity).toLocaleString("ru-RU") + "\u00A0₽";
  }

  document.getElementById("minus").addEventListener("click", function () {
    if (quantity > MIN_PLACES) { quantity--; render(); }
  });

  document.getElementById("plus").addEventListener("click", function () {
    if (quantity < MAX_PLACES) { quantity++; render(); }
  });

  // ---------- Подтверждение записи ----------

  const bookingScreen      = document.getElementById("booking-screen");
  const confirmationScreen = document.getElementById("confirmation-screen");

  form.addEventListener("submit", function (event) {
    event.preventDefault();

    if (!form.checkValidity()) {
      form.classList.add("was-validated");   // Bootstrap подсветит пустые поля
      return;
    }

    const name = document.getElementById("name").value.trim();
    document.getElementById("guest-name").textContent = name ? name + ", " : "";

    bookingScreen.hidden = true;
    confirmationScreen.hidden = false;
    document.title = "Запись подтверждена — На своей волне";
    window.scrollTo({ top: 0, behavior: "smooth" });
    confirmationScreen.querySelector("h2").focus();
  });

  // ---------- Кнопка «Добавить в календарь» ----------

  function pad(value) { return String(value).padStart(2, "0"); }

  function icsDate(date) {
    return date.getFullYear() + pad(date.getMonth() + 1) + pad(date.getDate()) +
           "T" + pad(date.getHours()) + pad(date.getMinutes()) + "00";
  }

  function parseWhen(value) {
    const parts = value.match(/(\d{2})\.(\d{2})\.(\d{4})\s+(\d{2}):(\d{2})/);
    if (!parts) return new Date();
    return new Date(parts[3], parts[2] - 1, parts[1], parts[4], parts[5]);
  }

  document.getElementById("add-to-calendar").addEventListener("click", function () {
    const start = parseWhen(document.getElementById("when").value);
    const end = new Date(start.getTime() + 60 * 60 * 1000);
    const course = document.getElementById("course-name").textContent.trim();

    const ics = [
      "BEGIN:VCALENDAR", "VERSION:2.0", "BEGIN:VEVENT",
      "UID:" + Date.now() + "@na-svoey-volne",
      "DTSTART:" + icsDate(start),
      "DTEND:" + icsDate(end),
      "SUMMARY:" + course + " — На своей волне",
      "LOCATION:Пляж",
      "DESCRIPTION:Встреча на пляже за 15 минут до занятия.",
      "END:VEVENT", "END:VCALENDAR"
    ].join("\r\n");

    const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "zanyatie.ics";
    link.click();
    URL.revokeObjectURL(url);

    this.textContent = "Файл для календаря скачан";
  });

  render();
})();