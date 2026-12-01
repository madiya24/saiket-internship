// 1. Grab the HTML elements
const searchForm = document.getElementById("search-form");
const searchInput = document.getElementById("search-input");
const chips = document.querySelectorAll(".chip");
const cards = document.querySelectorAll(".card");
const hearts = document.querySelectorAll(".heart");
const resultsCount = document.getElementById("results-count");
const noResults = document.getElementById("no-results");

// 2. State
let activeCategory = "all";
let favourites = JSON.parse(localStorage.getItem("stayhub-favourites")) || [];

// 3. Show or hide cards depending on the search and the category
function applyFilters() {
  const query = searchInput.value.trim().toLowerCase();
  let visible = 0;

  cards.forEach((card) => {
    const searchable = (
      card.dataset.location +
      " " +
      card.querySelector(".desc").textContent
    ).toLowerCase();

    const matchesCategory =
      activeCategory === "all" || card.dataset.category === activeCategory;
    const matchesSearch = searchable.includes(query);
    const show = matchesCategory && matchesSearch;

    card.classList.toggle("hidden", !show);
    if (show) visible++;
  });

  resultsCount.textContent = `${visible} ${visible === 1 ? "stay" : "stays"} found`;
  noResults.classList.toggle("hidden", visible !== 0);
}

// 4. Search form (button click or Enter) and live typing
searchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  applyFilters();
});

searchInput.addEventListener("input", applyFilters);

// 5. Category chips
chips.forEach((chip) => {
  chip.addEventListener("click", () => {
    activeCategory = chip.dataset.category;

    chips.forEach((other) => other.classList.remove("active"));
    chip.classList.add("active");

    applyFilters();
  });
});

// 6. Favourite hearts (saved in the browser)
hearts.forEach((heart) => {
  const id = heart.closest(".card").dataset.location;

  if (favourites.includes(id)) {
    heart.classList.add("active");
  }
  heart.setAttribute("aria-pressed", favourites.includes(id));

  heart.addEventListener("click", () => {
    const isSaved = heart.classList.toggle("active");
    heart.setAttribute("aria-pressed", isSaved);

    if (isSaved) {
      favourites.push(id);
    } else {
      favourites = favourites.filter((item) => item !== id);
    }

    localStorage.setItem("stayhub-favourites", JSON.stringify(favourites));
  });
});

// 7. Show the count when the page loads
applyFilters();

// 8. Login popup
const loginLink = document.getElementById("login-link");
const greeting = document.getElementById("user-greeting");
const modal = document.getElementById("login-modal");
const closeModalBtn = document.getElementById("close-modal");
const loginForm = document.getElementById("login-form");
const emailInput = document.getElementById("login-email");
const passwordInput = document.getElementById("login-password");
const togglePassword = document.getElementById("toggle-password");
const loginError = document.getElementById("login-error");

let currentUser = localStorage.getItem("stayhub-user");

function openModal() {
  loginError.textContent = "";
  modal.classList.remove("hidden");
  emailInput.focus();
}

function closeModal() {
  modal.classList.add("hidden");
  loginForm.reset();
  loginError.textContent = "";
  passwordInput.type = "password";
  togglePassword.textContent = "Show";
}

function updateAuthUI() {
  if (currentUser) {
    const name = currentUser.split("@")[0];
    const displayName = name.charAt(0).toUpperCase() + name.slice(1);
    greeting.textContent = `Hi, ${displayName}`;
    greeting.classList.remove("hidden");
    loginLink.textContent = "Log out";
  } else {
    greeting.classList.add("hidden");
    loginLink.textContent = "Log in";
  }
}

// Click on "Log in" opens the popup, click on "Log out" logs out
loginLink.addEventListener("click", (event) => {
  event.preventDefault();

  if (currentUser) {
    currentUser = null;
    localStorage.removeItem("stayhub-user");
    updateAuthUI();
  } else {
    openModal();
  }
});

// Close the popup: the X, a click outside the box, or the Escape key
closeModalBtn.addEventListener("click", closeModal);

modal.addEventListener("click", (event) => {
  if (event.target === modal) closeModal();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !modal.classList.contains("hidden")) {
    closeModal();
  }
});

// Show or hide the password
togglePassword.addEventListener("click", () => {
  const isHidden = passwordInput.type === "password";
  passwordInput.type = isHidden ? "text" : "password";
  togglePassword.textContent = isHidden ? "Hide" : "Show";
});

// Validate the form
loginForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const email = emailInput.value.trim();
  const password = passwordInput.value;
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (email === "" || password === "") {
    loginError.textContent = "Please fill in both fields.";
    return;
  }

  if (!emailPattern.test(email)) {
    loginError.textContent = "Please enter a valid email address.";
    return;
  }

  if (password.length < 6) {
    loginError.textContent = "Password must be at least 6 characters.";
    return;
  }

  // Success: remember only the email (never the password)
  currentUser = email;
  localStorage.setItem("stayhub-user", email);
  closeModal();
  updateAuthUI();
});

updateAuthUI();