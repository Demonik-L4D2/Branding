function createEmber() {
  const ember = document.createElement("div");
  ember.className = "ember";
  ember.style.left = Math.random() * window.innerWidth + "px";

  const duration = Math.random() * 5 + 4;
  ember.style.animation = `floatUp ${duration}s ease-in forwards`;

  const drift = (Math.random() - 0.5) * 300;
  ember.style.setProperty("--drift", drift + "px");

  document.body.appendChild(ember);

  setTimeout(() => ember.remove(), duration * 1000);
}

setInterval(createEmber, 400);

const observerOptions = {
  root: null,
  rootMargin: "0px",
  threshold: 0.15,
};

const observer = new IntersectionObserver((entries, obs) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      obs.unobserve(entry.target);
    }
  });
}, observerOptions);

document.querySelectorAll(".chronicle-section, .intro-text").forEach((el) => {
  observer.observe(el);
});
