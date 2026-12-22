(function () {
  const businessPhone = "+15704413637";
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
      sedan: [150, 180], "small-suv": [165, 200], "large-suv": [180, 230], xl: [200, 260]
    },
    "Premium Detail": {
      sedan: [225, 285], "small-suv": [250, 320], "large-suv": [275, 365], xl: [325, 445]
    },
    "Interior Only": {
      sedan: [120, 160], "small-suv": [135, 180], "large-suv": [150, 200], xl: [175, 235]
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

  function calculateEstimate() {
    const service = getValue("service");
    const size = getValue("vehicleSize") || "sedan";

    if (service === "Custom Request") {
      return { label: "Custom quote", note: "Describe what you need below. We’ll confirm the price before booking." };
    }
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
        label: "$150+",
        note: "Most first-time details land around Standard or Premium."
      };
    }

    const base = rates[service] && rates[service][size] ? rates[service][size] : [150, 225];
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
        note: "Starting estimate only. Final price and appointment confirmed by NOIRE."
      };
    }

    return {
      label: samePrice
        ? money(low) + (monthlyServices.has(service) ? "/mo" : "+")
        : money(low) + "-" + money(high) + "+",
      note: "Starting estimate only. Final price and appointment confirmed by NOIRE."
    };
  }

  function getEstimate() {
    const estimate = calculateEstimate();
    if (form.querySelector('input[data-custom="true"]:checked') && getValue("service") !== "Custom Request") {
      estimate.label = estimate.label.replace(/\+$/, "") + " + custom quote";
      estimate.note += " Custom work is additional and priced separately.";
    }
    return estimate;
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

  const premiumIncluded = new Set(["Seat Shampoo", "Carpet Shampoo", "Clay Bar Treatment", "Ceramic Spray Sealant", "Odor Elimination"]);
  function updatePreview() {
    const isPremium = getValue("service") === "Premium Detail";
    form.querySelectorAll('input[name="addons"]').forEach(box => {
      const included = isPremium && premiumIncluded.has(box.value);
      box.disabled = included;
      if (included) box.checked = false;
      const label = box.closest("label").querySelector("strong");
      if (!label.dataset.original) label.dataset.original = label.textContent;
      label.textContent = included ? "Included" : label.dataset.original;
    });
    const service = getValue("service");
    const help = {
      "Not sure yet": "Not sure? We’ll help you choose.",
      "Standard Detail": "Basic detail: interior + exterior cleaning for everyday dirt. Choose Standard for routine upkeep without shampoo or extraction. From $150 for sedans.",
      "Premium Detail": "Deep detail: everything in Standard, plus fabric shampoo and extraction where suitable, stain and odor treatment, and upgraded exterior protection. From $225 for sedans.",
      "Interior Only": "Interior cleaning from $120 for sedans. Shampoo and extraction can be added.",
      "Exterior Only": "Exterior wash, wheels and tires. From $60 for sedans.",
      "Custom Request": "Describe what you need below.",
      "Fleet Detailing": "Tell us about your vehicles in the optional notes.",
      "Monthly Plan": "Maintenance pricing depends on vehicle size and visit frequency."
    };
    document.getElementById("packageHelp").textContent = !service ? "Choose the service you need above." : (help[service] || "We’ll confirm the right service and price with you.");
    const customAddon = form.querySelector('input[data-custom="true"]');
    const custom = service === "Custom Request" || (customAddon && customAddon.checked);
    document.getElementById("customRequestFields").hidden = !custom;
    const estimate = getEstimate();
    const selectedAddons = getSelectedAddons();
    estimateRange.textContent = estimate.label;
    estimateNote.textContent = estimate.note;
    if (scheduleSummary) scheduleSummary.textContent = formatSchedule();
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
      (getValue("service") === "Custom Request" || form.querySelector('input[data-custom="true"]:checked')) ? "Custom request: " + (getValue("customRequest") || "Details to confirm") : "",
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
