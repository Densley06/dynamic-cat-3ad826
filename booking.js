(function () {
  const businessPhone = "+15705208858";
  const businessEmail = "noiremobiledetailing@gmail.com";
  const form = document.getElementById("quoteForm");
  const textButton = document.getElementById("textQuoteBtn");
  const callButton = document.getElementById("callQuoteBtn");
  const emailButton = document.getElementById("emailQuoteBtn");
  const copyButton = document.getElementById("copyQuoteBtn");
  const copyStatus = document.getElementById("copyStatus");
  const serviceSelect = document.getElementById("serviceSelect");
  const vehicleSizeSelect = document.getElementById("vehicleSizeSelect");
  const estimateRange = document.getElementById("estimateRange");
  const estimateNote = document.getElementById("estimateNote");
  const scheduleSummary = document.getElementById("scheduleSummary");
  const addonSummaryCount = document.getElementById("addonSummaryCount");

  const sizeLabels = {
    sedan: "Sedan / Small Car",
    "small-suv": "Small SUV / Crossover",
    "large-suv": "Truck / Jeep / Large SUV",
    xl: "XL / 3-Row / Minivan"
  };

  const rates = {
    "Standard Detail": {
      sedan: [130, 160],
      "small-suv": [145, 180],
      "large-suv": [160, 210],
      xl: [180, 240]
    },
    "Premium Detail": {
      sedan: [200, 260],
      "small-suv": [230, 300],
      "large-suv": [250, 340],
      xl: [300, 420]
    },
    "Interior Only": {
      sedan: [80, 120],
      "small-suv": [95, 145],
      "large-suv": [110, 165],
      xl: [130, 190]
    },
    "Exterior Only": {
      sedan: [60, 85],
      "small-suv": [70, 95],
      "large-suv": [80, 110],
      xl: [95, 130]
    },
    "Once-a-Month Plan": {
      sedan: [99, 99],
      "small-suv": [109, 109],
      "large-suv": [125, 125],
      xl: [145, 175]
    },
    "Twice-a-Month Plan": {
      sedan: [169, 169],
      "small-suv": [189, 189],
      "large-suv": [215, 215],
      xl: [249, 299]
    },
    "Monthly Plan": {
      sedan: [99, 169],
      "small-suv": [109, 189],
      "large-suv": [125, 215],
      xl: [145, 299]
    }
  };

  const conditionAdders = {
    "Light maintenance clean": [0, 0],
    "Normal everyday dirt": [0, 30],
    "Heavy dirt or stains": [30, 80],
    "Pet hair": [30, 70],
    "Odor issue": [30, 80],
    "Heavy reset needed": [60, 140]
  };

  const monthlyServices = new Set(["Once-a-Month Plan", "Twice-a-Month Plan"]);
  const quoteOnlyServices = new Set([
    "Ceramic Coating",
    "3-Year Ceramic Coating",
    "5-Year Ceramic Coating",
    "8-Year Ceramic Coating",
    "Paint Correction",
    "Paint Correction + Wax",
    "Paint Correction + Ceramic Coating",
    "Wax Protection",
    "Paint Protection Detail"
  ]);

  function money(value) {
    return "$" + Math.round(value);
  }

  function applyServiceFromUrl() {
    const params = new URLSearchParams(window.location.search);
    const service = params.get("service");

    if (!service || !serviceSelect) {
      return;
    }

    if (service === "Monthly Plan") {
      serviceSelect.value = "Monthly Plan";
      return;
    }

    const match = Array.from(serviceSelect.options).find((option) => option.value === service);
    if (match) {
      serviceSelect.value = service;
    }
  }

  function getValue(name) {
    const field = form.elements[name];
    return field && field.value ? field.value.trim() : "";
  }

  function getSelectedAddons() {
    return Array.from(form.querySelectorAll('input[name="addons"]:checked')).map((checkbox) => ({
      name: checkbox.value,
      min: Number(checkbox.dataset.min || 0),
      max: Number(checkbox.dataset.max || checkbox.dataset.min || 0)
    }));
  }

  function getEstimate() {
    const service = getValue("service");
    const size = getValue("vehicleSize") || "sedan";

    if (service === "Fleet Detailing") {
      return {
        label: "Custom fleet quote",
        note: "Fleet pricing depends on vehicle count, size, and frequency."
      };
    }

    if (service === "Paint Correction + Wax") {
      return {
        label: "Quote only",
        note: "Pricing depends on vehicle size, paint condition, correction needed, and preparation."
      };
    }

    if (quoteOnlyServices.has(service)) {
      return {
        label: "Quote only",
        note: "Protection pricing depends on vehicle size, paint condition, correction needed, prep, and coating choice."
      };
    }

    if (service === "Not sure yet") {
      return {
        label: "$130+",
        note: "Most first-time details land around Standard or Premium."
      };
    }

    const base = rates[service] && rates[service][size] ? rates[service][size] : [130, 200];
    const condition = conditionAdders[getValue("condition")] || [0, 0];
    const addonTotals = getSelectedAddons().reduce(
      (total, addon) => [total[0] + addon.min, total[1] + addon.max],
      [0, 0]
    );

    const low = base[0] + condition[0] + addonTotals[0];
    const high = base[1] + condition[1] + addonTotals[1];
    const samePrice = low === high;

    if (!monthlyServices.has(service)) {
      return {
        label: money(low) + "+",
        note: "Starting estimate only. Final price is confirmed by text."
      };
    }

    return {
      label: samePrice
        ? money(low) + (monthlyServices.has(service) ? "/mo" : "+")
        : money(low) + "-" + money(high) + "+",
      note: "Starting estimate only. Final price is confirmed by text."
    };
  }

  function formatSchedule() {
    const preferredDate = getValue("preferredDate");
    const timeWindow = getValue("timeWindow") || "Any time";
    const readableDate = preferredDate
      ? new Date(preferredDate + "T12:00:00").toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric"
        })
      : "";

    if (!preferredDate && timeWindow === "Any time") {
      return "Any date, any time";
    }

    if (!preferredDate) {
      return "Any date, " + timeWindow.toLowerCase();
    }

    return readableDate + ", " + timeWindow.toLowerCase();
  }

  function updatePreview() {
    const estimate = getEstimate();
    const selectedAddons = getSelectedAddons();
    estimateRange.textContent = estimate.label;
    estimateNote.textContent = estimate.note;
    scheduleSummary.textContent = formatSchedule();
    addonSummaryCount.textContent = selectedAddons.length === 1
      ? "1 selected"
      : selectedAddons.length + " selected";
  }

  function buildMessage() {
    const selectedAddons = getSelectedAddons().map((addon) => addon.name);
    const estimate = getEstimate();
    const message = [
      "Hi Noire, I would like a detail quote.",
      "",
      "Name: " + (getValue("name") || "Not provided"),
      "Phone: " + (getValue("phone") || "Not provided"),
      "Town / location: " + (getValue("location") || "Not provided"),
      "Vehicle: " + (getValue("vehicle") || "Not provided"),
      "Vehicle size: " + (sizeLabels[getValue("vehicleSize")] || "Not provided"),
      "Service wanted: " + (getValue("service") || "Not sure yet"),
      "Condition: " + (getValue("condition") || "Not provided"),
      "Add-ons: " + (selectedAddons.length ? selectedAddons.join(", ") : "None selected"),
      "Preferred schedule: " + formatSchedule(),
      "Website estimate: " + estimate.label,
      "Notes: " + (getValue("notes") || "None"),
      "",
      "You can ask me for photos if needed."
    ];

    return message.join("\n");
  }

  function openText() {
    const separator = /iPad|iPhone|iPod/i.test(navigator.userAgent) ? "&" : "?";
    window.location.href = "sms:" + businessPhone + separator + "body=" + encodeURIComponent(buildMessage());
  }

  function openCall() {
    window.location.href = "tel:" + businessPhone;
  }

  function openEmail() {
    const subject = "Noire detail quote request";
    const body = buildMessage();
    window.location.href = "mailto:" + businessEmail + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
  }

  async function copyMessage() {
    try {
      await navigator.clipboard.writeText(buildMessage());
      copyStatus.textContent = "Quote message copied. Paste it into a text to Noire.";
    } catch (error) {
      copyStatus.textContent = "Copy did not work here. Use the text or email button instead.";
    }
  }

  applyServiceFromUrl();
  updatePreview();
  form.addEventListener("input", updatePreview);
  form.addEventListener("change", updatePreview);
  textButton.addEventListener("click", openText);
  callButton.addEventListener("click", openCall);
  emailButton.addEventListener("click", openEmail);
  copyButton.addEventListener("click", copyMessage);
})();
