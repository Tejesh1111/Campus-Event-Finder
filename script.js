const events = [
  { id: 1, title: "Git & GitHub Basics", category: "Coding", date: "2027-01-12", seatsLeft: 8 },
  { id: 2, title: "Figma Wireframing Jam", category: "Design", date: "2027-01-14", seatsLeft: 0 },
  { id: 3, title: "Intro to REST APIs", category: "Coding", date: "2027-01-16", seatsLeft: 5 },
  { id: 4, title: "Campus Photo Walk", category: "Clubs", date: "2027-01-18", seatsLeft: 12 },
  { id: 5, title: "CSS Grid Clinic", category: "Design", date: "2027-01-20", seatsLeft: 3 },
  { id: 6, title: "Open Source Night", category: "Coding", date: "2027-01-22", seatsLeft: 0 }
];

// A Set keeps track of the events this visitor has reserved.
const reservedEvents = new Set();

let selectedCategory = "All";
let searchText = "";

const eventGrid = document.getElementById("event-grid");
const emptyState = document.getElementById("empty-state");
const searchInput = document.getElementById("search-input");
const eventCount = document.getElementById("event-count");
const filterButtons = document.querySelectorAll(".filter-btn");

function formatDate(dateString) {
  // Use UTC so the date does not shift in time zones west/east of UTC.
  return new Date(`${dateString}T00:00:00`).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC"
  });
}

function getVisibleEvents() {
  return events.filter((event) => {
    const matchesCategory =
      selectedCategory === "All" || event.category === selectedCategory;
    const matchesSearch = event.title
      .toLowerCase()
      .includes(searchText.trim().toLowerCase());

    return matchesCategory && matchesSearch;
  });
}

function createEventCard(event) {
  const isReserved = reservedEvents.has(event.id);
  const isFull = event.seatsLeft === 0 && !isReserved;

  const card = document.createElement("article");
  card.className = "event-card";

  const top = document.createElement("div");
  top.className = "card-top";

  const category = document.createElement("span");
  category.className = `category category-${event.category.toLowerCase()}`;
  category.textContent = event.category;

  const number = document.createElement("span");
  number.className = "event-number";
  number.textContent = `#${String(event.id).padStart(2, "0")}`;
  top.append(category, number);

  const title = document.createElement("h3");
  title.textContent = event.title;

  const date = document.createElement("div");
  date.className = "event-date";
  date.innerHTML = `
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="3.5" y="5" width="17" height="15" rx="2"></rect>
      <path d="M7.5 3v4M16.5 3v4M3.5 9.5h17"></path>
    </svg>
    <span>${formatDate(event.date)}</span>
  `;

  const bottom = document.createElement("div");
  bottom.className = "card-bottom";

  const seats = document.createElement("span");
  seats.className = `seat-status${isFull ? " full" : ""}`;
  if (isFull) {
    seats.textContent = "Full · 0 seats left";
  } else {
    seats.innerHTML = `<strong>${event.seatsLeft}</strong> ${event.seatsLeft === 1 ? "seat" : "seats"} left`;
  }

  const button = document.createElement("button");
  button.className = `rsvp-btn${isReserved ? " reserved" : ""}`;
  button.type = "button";
  button.textContent = isReserved ? "✓  Cancel RSVP" : isFull ? "Full" : "RSVP";
  button.disabled = isFull;
  button.setAttribute("aria-label", isReserved
    ? `Cancel RSVP for ${event.title}`
    : isFull ? `${event.title} is full` : `RSVP for ${event.title}`);
  button.addEventListener("click", () => toggleRsvp(event.id));

  bottom.append(seats, button);
  card.append(top, title, date, bottom);
  return card;
}

function renderEvents() {
  const visibleEvents = getVisibleEvents();
  eventGrid.replaceChildren(...visibleEvents.map(createEventCard));
  emptyState.hidden = visibleEvents.length !== 0;
  eventGrid.hidden = visibleEvents.length === 0;
  eventCount.textContent = visibleEvents.length;
}

function toggleRsvp(eventId) {
  const event = events.find((item) => item.id === eventId);
  if (!event) return;

  if (reservedEvents.has(eventId)) {
    reservedEvents.delete(eventId);
    event.seatsLeft += 1;
  } else {
    // Guard against a full event even if the UI has not been refreshed yet.
    if (event.seatsLeft <= 0) return;
    reservedEvents.add(eventId);
    event.seatsLeft -= 1;
  }

  renderEvents();
}

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    selectedCategory = button.dataset.category;

    filterButtons.forEach((filterButton) => {
      const isActive = filterButton === button;
      filterButton.classList.toggle("active", isActive);
      filterButton.setAttribute("aria-pressed", String(isActive));
    });

    renderEvents();
  });
});

searchInput.addEventListener("input", (event) => {
  searchText = event.target.value;
  renderEvents();
});

document.getElementById("clear-filters").addEventListener("click", () => {
  selectedCategory = "All";
  searchText = "";
  searchInput.value = "";

  filterButtons.forEach((button) => {
    const isActive = button.dataset.category === "All";
    button.classList.toggle("active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });

  renderEvents();
});

// Initial render
renderEvents();
