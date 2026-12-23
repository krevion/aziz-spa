(function () {

  const menuToggle = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".nav");

  if (menuToggle && nav) {
    menuToggle.addEventListener("click", function () {
      const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
      menuToggle.setAttribute("aria-expanded", String(!isOpen));
      nav.classList.toggle("is-open", !isOpen);
    });

    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) {
        menuToggle.setAttribute("aria-expanded", "false");
        nav.classList.remove("is-open");
      }
    });
  }

  const year = document.querySelector("[data-year]");
  if (year) {
    year.textContent = String(new Date().getFullYear());
  }

  const mapLoader = document.querySelector(".map-loader");
  if (mapLoader) {
    mapLoader.addEventListener("click", function () {
      const mapUrl = "https://www.google.com/maps?q=-1.2716661,36.8062184&output=embed";
      const iframe = document.createElement("iframe");
      iframe.className = "map-frame";
      iframe.title = "Map showing Azizi Spa at Metropolitan Estate";
      iframe.src = mapUrl;
      iframe.loading = "lazy";
      iframe.referrerPolicy = "no-referrer-when-downgrade";
      mapLoader.replaceWith(iframe);
    });
  }

  const form = document.querySelector("#booking-form");
  if (!form) return;

  const dateInput = form.querySelector("#date");
  const timeInput = form.querySelector("#time");
  const serviceInput = form.querySelector("#service");
  const status = form.querySelector(".form-status");

  function getNairobiDateParts() {
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Africa/Nairobi",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false
    }).formatToParts(new Date());

    const values = {};
    parts.forEach(function (part) {
      values[part.type] = part.value;
    });
    return values;
  }

  function setDateLimits() {
    const now = getNairobiDateParts();
    const today = now.year + "-" + now.month + "-" + now.day;
    dateInput.min = today;
  }

  function isValidKenyanPhone(value) {
    const phone = value.trim().replace(/[\s-]/g, "");
    return /^(07|01)\d{8}$/.test(phone) || /^\+254(7|1)\d{8}$/.test(phone);
  }

  function setFieldError(field, message) {
    const wrapper = field.closest(".field");
    const error = wrapper ? wrapper.querySelector(".field-error") : null;
    field.setAttribute("aria-invalid", message ? "true" : "false");
    if (error) error.textContent = message || "";
  }

  function validate() {
    let valid = true;
    const requiredFields = form.querySelectorAll("[required]");

    requiredFields.forEach(function (field) {
      setFieldError(field, "");
    });

    const name = form.querySelector("#name");
    if (name.value.trim().length < 2) {
      setFieldError(name, "Please enter your name.");
      valid = false;
    }

    const phone = form.querySelector("#phone");
    if (!isValidKenyanPhone(phone.value)) {
      setFieldError(phone, "Use 07..., 01..., or +254...");
      valid = false;
    }

    if (!serviceInput.value) {
      setFieldError(serviceInput, "Please select a service.");
      valid = false;
    }

    const now = getNairobiDateParts();
    const today = now.year + "-" + now.month + "-" + now.day;
    const selectedDate = dateInput.value;
    if (!selectedDate) {
      setFieldError(dateInput, "Please choose a date.");
      valid = false;
    } else if (selectedDate < today) {
      setFieldError(dateInput, "Past dates cannot be booked.");
      valid = false;
    }

    const time = timeInput.value;
    if (!time) {
      setFieldError(timeInput, "Please choose a time.");
      valid = false;
    } else if (time < "08:00" || time > "22:00") {
      setFieldError(timeInput, "Choose a time from 8:00 AM to 10:00 PM.");
      valid = false;
    } else if (selectedDate === today) {
      const currentMinutes = Number(now.hour) * 60 + Number(now.minute);
      const timeParts = time.split(":");
      const selectedMinutes = Number(timeParts[0]) * 60 + Number(timeParts[1]);
      if (selectedMinutes <= currentMinutes) {
        setFieldError(timeInput, "Choose a future time in East Africa Time.");
        valid = false;
      }
    }

    const guests = Number(form.querySelector("#guests").value);
    if (!Number.isInteger(guests) || guests < 1 || guests > 20) {
      setFieldError(form.querySelector("#guests"), "Choose between 1 and 20 guests.");
      valid = false;
    }

    return valid;
  }

  setDateLimits();
  dateInput.addEventListener("change", setDateLimits);

  const params = new URLSearchParams(window.location.search);
  const preselected = params.get("service");
  if (preselected && [...serviceInput.options].some(function (option) {
    return option.value === preselected;
  })) {
    serviceInput.value = preselected;
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    status.textContent = "";

    if (!validate()) {
      const invalid = form.querySelector('[aria-invalid="true"]');
      if (invalid) invalid.focus();
      return;
    }

    const data = new FormData(form);
    const lines = [
      "Hello Azizi Spa, I would like to book:",
      "",
      "Name: " + data.get("name"),
      "Phone: " + data.get("phone"),
      "Service: " + data.get("service"),
      "Date: " + data.get("date"),
      "Time: " + data.get("time") + " (EAT)",
      "Number of guests: " + data.get("guests"),
      "Notes: " + (data.get("notes").trim() || "None")
    ];
    const message = encodeURIComponent(lines.join("\n"));
    const whatsappUrl = "https://wa.me/254796471899?text=" + message;

    status.textContent = "Press Send in WhatsApp to request your booking. This is confirmed only when the spa replies.";
    window.open(whatsappUrl, "_blank", "noopener");
  });
}());
