const prelude = document.querySelector("[data-prelude]");
const enterButton = document.querySelector("[data-enter]");
const weddingAudio = document.querySelector("[data-wedding-audio]");
const musicToggle = document.querySelector("[data-music-toggle]");
const musicIcon = document.querySelector("[data-music-icon]");
const musicLabel = document.querySelector("[data-music-label]");

let musicStarted = false;

function updateMusicButton() {
  if (!musicToggle || !weddingAudio) return;
  const isPlaying = !weddingAudio.paused;
  musicToggle.classList.toggle("is-playing", isPlaying);
  musicToggle.setAttribute("aria-label", isPlaying ? "Pausar música" : "Reproducir música");
  if (musicIcon) musicIcon.textContent = isPlaying ? "♫" : "♪";
  if (musicLabel) musicLabel.textContent = isPlaying ? "Pausar" : "Música";
}

async function playWeddingMusic() {
  if (!weddingAudio) return;

  try {
    weddingAudio.volume = 0.72;
    await weddingAudio.play();
    musicStarted = true;
  } catch {
    musicStarted = false;
  } finally {
    updateMusicButton();
  }
}

function hidePrelude() {
  if (!prelude) return;
  prelude.classList.add("is-hidden");
  document.body.classList.remove("is-locked");
}

if (prelude) {
  document.body.classList.add("is-locked");
  enterButton?.addEventListener("click", () => {
    hidePrelude();
    playWeddingMusic();
  });
}

musicToggle?.addEventListener("click", () => {
  if (!weddingAudio) return;

  if (!musicStarted || weddingAudio.paused) {
    playWeddingMusic();
    return;
  }

  weddingAudio.pause();
  updateMusicButton();
});

weddingAudio?.addEventListener("play", updateMusicButton);
weddingAudio?.addEventListener("pause", updateMusicButton);
updateMusicButton();

const weddingDateElement = document.querySelector("[data-wedding-date]");

if (weddingDateElement) {
  const weddingDate = new Date(weddingDateElement.dataset.weddingDate).getTime();
  const fields = {
    days: document.querySelector("#days"),
    hours: document.querySelector("#hours"),
    minutes: document.querySelector("#minutes"),
    seconds: document.querySelector("#seconds"),
  };
  const message = document.querySelector("#countdown-message");

  function pad(value) {
    return String(value).padStart(2, "0");
  }

  function updateCountdown() {
    const distance = weddingDate - Date.now();

    if (distance <= 0) {
      Object.values(fields).forEach((field) => {
        if (field) field.textContent = "00";
      });
      if (message) message.textContent = "¡Llegó nuestro gran día!";
      return;
    }

    fields.days.textContent = pad(Math.floor(distance / 86_400_000));
    fields.hours.textContent = pad(Math.floor((distance % 86_400_000) / 3_600_000));
    fields.minutes.textContent = pad(Math.floor((distance % 3_600_000) / 60_000));
    fields.seconds.textContent = pad(Math.floor((distance % 60_000) / 1_000));
  }

  updateCountdown();
  setInterval(updateCountdown, 1_000);
}

const revealElements = document.querySelectorAll(".reveal");
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.16 }
);

revealElements.forEach((element) => observer.observe(element));

const lightbox = document.querySelector("[data-lightbox-modal]");
const lightboxImage = lightbox?.querySelector("img");
const closeLightboxButton = document.querySelector("[data-lightbox-close]");
const galleryButtons = document.querySelectorAll("[data-lightbox]");

function openLightbox(src, alt) {
  if (!lightbox || !lightboxImage) return;
  lightboxImage.src = src;
  lightboxImage.alt = alt || "Fotografía de Carlos y Andrea";
  lightbox.classList.add("is-open");
  lightbox.setAttribute("aria-hidden", "false");
}

function closeLightbox() {
  if (!lightbox || !lightboxImage) return;
  lightbox.classList.remove("is-open");
  lightbox.setAttribute("aria-hidden", "true");
  lightboxImage.src = "";
}

galleryButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const image = button.querySelector("img");
    openLightbox(button.dataset.lightbox, image?.alt);
  });
});

closeLightboxButton?.addEventListener("click", closeLightbox);
lightbox?.addEventListener("click", (event) => {
  if (event.target === lightbox) closeLightbox();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeLightbox();
});
