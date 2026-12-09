/* ==========================
   MOBILE NAVIGATION
========================== */

const hamburger = document.querySelector(".hamburger");

const navLinks = document.querySelector(".nav-links");

if (hamburger && navLinks) {
  hamburger.addEventListener("click", () => {
    navLinks.classList.toggle("active");
    const isOpen = navLinks.classList.contains("active");
    hamburger.setAttribute("aria-expanded", String(isOpen));

    const icon = hamburger.querySelector("i");

    if (!icon) return;

    if (isOpen) {
      icon.classList.remove("fa-bars");

      icon.classList.add("fa-times");
    } else {
      icon.classList.remove("fa-times");

      icon.classList.add("fa-bars");
    }
  });
}

/* ==========================
   CLOSE MENU ON LINK CLICK
========================== */

document.querySelectorAll(".nav-links a").forEach((link) => {
  link.addEventListener("click", () => {
    if (window.innerWidth <= 768 && navLinks) {
      navLinks.classList.remove("active");
      if (hamburger) hamburger.setAttribute("aria-expanded", "false");

      if (hamburger) {
        const icon = hamburger.querySelector("i");

        if (icon) {
          icon.classList.remove("fa-times");

          icon.classList.add("fa-bars");
        }
      }
    }
  });
});

if (hamburger && navLinks) {
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && navLinks.classList.contains("active")) {
      navLinks.classList.remove("active");
      hamburger.setAttribute("aria-expanded", "false");
      hamburger.querySelector("i")?.classList.replace("fa-times", "fa-bars");
      hamburger.focus();
    }
  });
}

/* ==========================
   STICKY HEADER EFFECT
========================== */

window.addEventListener("scroll", () => {
  const header = document.querySelector("header");

  if (!header) return;

  if (window.scrollY > 50) {
    header.style.boxShadow = "0 10px 30px rgba(0,0,0,0.12)";
  } else {
    header.style.boxShadow = "0 4px 20px rgba(0,0,0,0.08)";
  }
});

/* ==========================
   SMOOTH SCROLL
========================== */

document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener("click", function (e) {
    const target = document.querySelector(this.getAttribute("href"));

    if (target) {
      e.preventDefault();

      target.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  });
});

/* ==========================
   COUNTER ANIMATION
========================== */

function animateCounter(element) {
  const target = parseInt(element.getAttribute("data-target"));

  if (isNaN(target)) return;

  let count = 0;

  const speed = Math.max(target / 100, 1);

  const updateCounter = () => {
    count += speed;

    if (count < target) {
      element.innerText = Math.floor(count);

      requestAnimationFrame(updateCounter);
    } else {
      element.innerText = target.toLocaleString();
    }
  };

  updateCounter();
}

/* ==========================
   COUNTER OBSERVER
========================== */

if ("IntersectionObserver" in window) {
  const counterObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          counterObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.5 },
  );
  document.querySelectorAll(".counter").forEach((counter) => {
    counterObserver.observe(counter);
  });
} else {
  document.querySelectorAll(".counter").forEach(animateCounter);
}

/* ==========================
   FAQ TOGGLE
========================== */

document.querySelectorAll(".faq-question").forEach((question) => {
  question.addEventListener("click", () => {
    const answer = question.nextElementSibling;

    if (!answer) return;

    if (answer.classList.contains("active")) {
      answer.classList.remove("active");
    } else {
      document.querySelectorAll(".faq-answer").forEach((item) => {
        item.classList.remove("active");
      });

      answer.classList.add("active");
    }
  });
});

/* ==========================
   SCROLL REVEAL ANIMATION
========================== */

const revealElements = document.querySelectorAll(
  `
.card,
.feature-box,
.service-card,
.hotel-card,
.testimonial,
.emergency-card,
.place-card
`,
);

if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.2 },
  );
  revealElements.forEach((element) => revealObserver.observe(element));
} else {
  revealElements.forEach((element) => element.classList.add("is-visible"));
}

/* ==========================
   TOURIST PLACE SEARCH
========================== */

const placeSearch = document.getElementById("placeSearch");

if (placeSearch) {
  placeSearch.addEventListener("keyup", () => {
    const value = placeSearch.value.toLowerCase().trim();

    const cards = document.querySelectorAll(".place-card");

    cards.forEach((card) => {
      const title = card.querySelector("h3");

      if (!title) return;

      const text = `${title.innerText} ${card.dataset.category || ""}`.toLowerCase();

      if (text.includes(value)) {
        card.style.display = "block";
      } else {
        card.style.display = "none";
      }
    });
  });
}

/* ==========================
   HOTEL SEARCH
========================== */

/* ==========================
   FARE CALCULATOR
========================== */

function calculateFare() {
  const distanceInput = document.getElementById("distance");

  if (!distanceInput) return;

  const distance = Number(distanceInput.value);
  const fareStatus = document.getElementById("fareStatus");

  if (!Number.isFinite(distance) || distance <= 0) {
    if (fareStatus) fareStatus.textContent = "Enter a distance greater than zero.";
    return;
  }

  const rates = [
    ["autoBaseFare", "autoRate", "autoFare"],
    ["erickshawBaseFare", "erickshawRate", "erickshawFare"],
    ["taxiBaseFare", "taxiRate", "taxiFare"],
    ["busBaseFare", "busRate", "busFare"],
  ];
  const estimates = [];

  for (const [baseId, rateId, resultId] of rates) {
    const baseInput = document.getElementById(baseId);
    const rateInput = document.getElementById(rateId);
    const baseFare = baseInput ? Number(baseInput.value) : NaN;
    const perKm = rateInput ? Number(rateInput.value) : NaN;

    if (
      !baseInput ||
      !rateInput ||
      baseInput.value.trim() === "" ||
      rateInput.value.trim() === "" ||
      !Number.isFinite(baseFare) ||
      !Number.isFinite(perKm) ||
      baseFare < 0 ||
      perKm < 0
    ) {
      if (fareStatus) {
        fareStatus.textContent = "Enter a quoted base fare and per-kilometre rate for each vehicle.";
      }
      return;
    }

    estimates.push({ resultId, amount: baseFare + distance * perKm });
  }

  estimates.forEach(({ resultId, amount }) => {
    const result = document.getElementById(resultId);
    if (!result) return;
    result.textContent = `₹ ${amount.toFixed(2)}`;
    animateFareResult(result);
  });
  if (fareStatus) {
    fareStatus.textContent = "Estimate uses only the rates you entered. Confirm the final fare with your transport provider.";
  }
}

/* ==========================
   GLOBAL FUNCTION
========================== */

window.calculateFare = calculateFare;

/* ==========================
   QUICK DISTANCE BUTTONS
========================== */

document.querySelectorAll(".distance-btn").forEach((button) => {
  button.addEventListener("click", () => {
    const km = parseFloat(button.getAttribute("data-km"));

    const distanceInput = document.getElementById("distance");

    if (distanceInput) {
      distanceInput.value = km;
      calculateFare();
    }
  });
});

/* ==========================
   AUTO CALCULATE ON INPUT
========================== */

const distanceField = document.getElementById("distance");

if (distanceField) {
  distanceField.addEventListener("input", () => {
    if (parseFloat(distanceField.value) > 0) {
      calculateFare();
    }
  });
}

/* ==========================
   FARE RESULT ANIMATION
========================== */

function animateFareResult(element) {
  if (!element) return;

  element.style.transform = "scale(1.08)";

  setTimeout(() => {
    element.style.transform = "scale(1)";
  }, 250);
}

/* ==========================
   ENABLE TRANSITION
========================== */

["autoFare", "erickshawFare", "taxiFare", "busFare"].forEach((id) => {
  const el = document.getElementById(id);

  if (el) {
    el.style.transition = "transform 0.25s ease";
  }
});

/* ==========================
   COMPLAINT FORM VALIDATION
========================== */

const complaintForm = document.getElementById("complaintForm");

if (complaintForm) {
  complaintForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const touristName = document.getElementById("touristName").value.trim();
    const mobile = document.getElementById("mobileNumber").value.trim();
    const description = document.getElementById("description").value.trim();
    const complaintStatus = document.getElementById("complaintStatus");

    if (touristName.length < 3) {
      complaintStatus.textContent = "Enter a name with at least three characters.";
      return;
    }
    if (!/^[0-9]{10}$/.test(mobile)) {
      complaintStatus.textContent = "Enter a valid 10-digit mobile number.";
      return;
    }
    if (description.length < 20) {
      complaintStatus.textContent = "Describe the issue in at least 20 characters.";
      return;
    }

    const fields = [
      ["Name", touristName],
      ["Mobile", mobile],
      ["Vehicle number", document.getElementById("vehicleNumber").value.trim()],
      ["Driver name", document.getElementById("driverName").value.trim()],
      ["Charged fare", document.getElementById("chargedFare").value.trim()],
      ["Expected fare", document.getElementById("expectedFare").value.trim()],
      ["Complaint type", document.getElementById("complaintType").value],
      ["Description", description],
    ];
    const body = fields.map(([label, value]) => `${label}: ${value || "Not provided"}`).join("\n");
    const subject = encodeURIComponent("Ayodhya Sarthi travel-service complaint");
    const message = encodeURIComponent(`${body}\n\nPlease review this draft before sending. Attach evidence manually if needed.`);
    const email = "ayodhyasarthi@zohomail.in";
    complaintStatus.textContent = "Your email app should open a draft. Review and send it there; no complaint is sent by this website.";
    window.location.href = `mailto:${email}?subject=${subject}&body=${message}`;
  });
}

/* ==========================
   IMAGE PREVIEW
========================== */

const imageUpload = document.getElementById("uploadImage");

if (imageUpload) {
  imageUpload.addEventListener("change", function () {
    const file = this.files[0];

    if (!file) return;

    const reader = new FileReader();

    reader.onload = function (e) {
      const preview = document.getElementById("previewImage");

      if (preview) {
        preview.src = e.target.result;

        preview.style.display = "block";
      }
    };

    reader.readAsDataURL(file);
  });
}

/* ==========================
   LIVE DATE & TIME
========================== */

function updateDateTime() {
  const liveTime = document.getElementById("liveTime");

  if (!liveTime) return;

  const now = new Date();

  const date = now.toLocaleDateString("en-IN");

  const time = now.toLocaleTimeString("en-IN");

  liveTime.textContent = `${date} | ${time}`;
}

updateDateTime();

setInterval(updateDateTime, 1000);

/* ==========================
   BACK TO TOP BUTTON
========================== */

const backToTop = document.getElementById("backToTop");

if (backToTop) {
  backToTop.style.display = "none";

  window.addEventListener("scroll", () => {
    if (window.scrollY > 400) {
      backToTop.style.display = "flex";
    } else {
      backToTop.style.display = "none";
    }
  });

  backToTop.addEventListener("click", () => {
    window.scrollTo({
      top: 0,

      behavior: "smooth",
    });
  });
}

/* ==========================
   WEATHER BOX
========================== */

const weatherBox = document.getElementById("weatherBox");

if (weatherBox) {
  weatherBox.textContent = "Live weather data is not connected. Check a current weather service before travelling.";
}

/* ==========================
   NEWS TICKER
========================== */

const newsTicker = document.getElementById("newsTicker");

if (newsTicker) {
  newsTicker.textContent = "Opening times, prices and local services can change. Confirm current details with official providers.";
}

/* ==========================
   CURRENT YEAR
========================== */

const currentYear = document.getElementById("currentYear");

if (currentYear) {
  currentYear.textContent = new Date().getFullYear();
}

/* ==========================
   PAGE LOADER
========================== */

window.addEventListener("load", () => {
  const loader = document.getElementById("loader");

  if (loader) {
    loader.style.transition = "0.5s ease";

    loader.style.opacity = "0";

    setTimeout(() => {
      loader.style.display = "none";
    }, 500);
  }
});

/* ==========================
   CARD HOVER EFFECT
========================== */

/* ==========================
   PAGE READY MESSAGE
========================== */

/* =====================================================
   END OF APP.JS
===================================================== */
