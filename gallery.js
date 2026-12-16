(function () {
  const featuredImage = document.getElementById("galleryFeaturedImage");
  const featuredCaption = document.getElementById("galleryFeaturedCaption");
  const featuredCount = document.getElementById("galleryFeaturedCount");
  const viewer = document.querySelector(".gallery-viewer");
  const previousButton = document.querySelector("[data-gallery-prev]");
  const nextButton = document.querySelector("[data-gallery-next]");
  const modal = document.getElementById("galleryModal");
  const modalImage = document.getElementById("galleryModalImage");
  const modalCaption = document.getElementById("galleryModalCaption");
  const modalCount = document.getElementById("galleryModalCount");
  const closeButton = document.querySelector("[data-gallery-close]");
  const modalPreviousButton = document.querySelector("[data-modal-prev]");
  const modalNextButton = document.querySelector("[data-modal-next]");
  const cards = Array.from(document.querySelectorAll(".gallery-card"));

  if (!featuredImage || !featuredCaption || !featuredCount || !viewer || !modal || cards.length === 0) {
    return;
  }

  const photos = cards.map((card) => {
    const image = card.querySelector("img");
    const caption = card.querySelector("figcaption");

    return {
      src: card.getAttribute("href"),
      alt: image ? image.getAttribute("alt") : "",
      caption: caption ? caption.textContent.trim() : "Noire detail photo"
    };
  });

  let activeIndex = 0;
  let viewerTouchStartX = 0;
  let modalTouchStartX = 0;
  let modalOpen = false;

  function renderPhoto() {
    const photo = photos[activeIndex];

    featuredImage.src = photo.src;
    featuredImage.alt = photo.alt;
    featuredCaption.textContent = photo.caption;
    featuredCount.textContent = activeIndex + 1 + " / " + photos.length;

    if (modalImage && modalCaption && modalCount) {
      modalImage.src = photo.src;
      modalImage.alt = photo.alt;
      modalCaption.textContent = photo.caption;
      modalCount.textContent = activeIndex + 1 + " / " + photos.length;
    }

    cards.forEach((card, cardIndex) => {
      card.classList.toggle("is-active", cardIndex === activeIndex);
    });
  }

  function showPhoto(index) {
    activeIndex = (index + photos.length) % photos.length;
    renderPhoto();
  }

  function movePhoto(direction) {
    showPhoto(activeIndex + direction);
  }

  function focusCloseButton() {
    if (!closeButton) {
      return;
    }

    try {
      closeButton.focus({ preventScroll: true });
    } catch (error) {
      closeButton.focus();
    }
  }

  function openModal(index) {
    showPhoto(index);
    modalOpen = true;
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
    focusCloseButton();
  }

  function closeModal() {
    modalOpen = false;
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
  }

  previousButton.addEventListener("click", () => movePhoto(-1));
  nextButton.addEventListener("click", () => movePhoto(1));

  viewer.addEventListener("touchstart", (event) => {
    viewerTouchStartX = event.changedTouches[0].clientX;
  }, { passive: true });

  viewer.addEventListener("touchend", (event) => {
    const deltaX = event.changedTouches[0].clientX - viewerTouchStartX;

    if (Math.abs(deltaX) < 45) {
      return;
    }

    movePhoto(deltaX > 0 ? -1 : 1);
  }, { passive: true });

  if (modalPreviousButton) {
    modalPreviousButton.addEventListener("click", () => movePhoto(-1));
  }

  if (modalNextButton) {
    modalNextButton.addEventListener("click", () => movePhoto(1));
  }

  if (closeButton) {
    closeButton.addEventListener("click", closeModal);
  }

  modal.addEventListener("click", (event) => {
    if (event.target === modal) {
      closeModal();
    }
  });

  modal.addEventListener("touchstart", (event) => {
    modalTouchStartX = event.changedTouches[0].clientX;
  }, { passive: true });

  modal.addEventListener("touchend", (event) => {
    const deltaX = event.changedTouches[0].clientX - modalTouchStartX;

    if (Math.abs(deltaX) < 45) {
      return;
    }

    movePhoto(deltaX > 0 ? -1 : 1);
  }, { passive: true });

  document.addEventListener("keydown", (event) => {
    if (!modalOpen) {
      return;
    }

    if (event.key === "Escape") {
      closeModal();
    }

    if (event.key === "ArrowLeft") {
      movePhoto(-1);
    }

    if (event.key === "ArrowRight") {
      movePhoto(1);
    }
  });

  cards.forEach((card, index) => {
    card.addEventListener("click", (event) => {
      event.preventDefault();
      openModal(index);
    });
  });

  showPhoto(0);
})();
