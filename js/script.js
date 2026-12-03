const REQUESTS_KEY = "proflineRequests";
const AVAILABILITY_KEY = "proflineFacultyAvailability";
const THEME_KEY = "proflineTheme";
const USER_KEY = "proflineDemoUser";

const accounts = [
  {
    id: "student.demo",
    password: "Student123!",
    name: "Ritwik",
    rollNo: "DEMO-2026-001",
    role: "student"
  },
  {
    id: "teacher.demo",
    password: "Teacher123!",
    name: "Dr. Riya Mehta",
    role: "faculty"
  }, 
    {
    id: "Harvey.demo",
    password: "Harvey123!",
    name: "Harvey Specter",
    role: "faculty"
  },
    {
    id: "Sheldon.demo",
    password: "Sheldon123!",
    name: "Sheldon Cooper",
    rollNo: "DEMO-2026-002",
    role: "student"
  }
];

const faculty = [
  ["faculty-neeraj", "Dr. Neeraj K. Dhanwani"],
  ["faculty-alok", "Dr. Alok Agarwal"],
  ["faculty-amey", "Dr. Amey S. Deshpande"],
  ["faculty-ambalika", "Dr. Ambalika Guha"],
  ["faculty-bijoy", "Dr. Bijoy Chand Chatterjee"],
  ["faculty-preeti", "Dr. Preeti Bhandari"],
  ["faculty-chandra", "Dr. Chandra B. Kumar"],
  ["faculty-payal", "Dr. Payel Mukherjee"],
  ["faculty-sandeep", "Dr. Sandeep Kumar"],
  ["faculty-sahil", "Dr. Sahil"],
  ["faculty-ankit", "Dr. Ankit Jain"],
  ["faculty-girija", "Dr. Girija Shankar"],
  ["faculty-tamalika", "Dr. Tamalika Chaira"],
  ["faculty-ankita", "Dr. Ankita Gaur"],
  ["faculty-shashank", "Dr. Shashank Sheshar Singh"],
  ["faculty-swati", "Dr. Swati Chandra"],
  ["faculty-aanand", "Mr. Aanand Upadhayay"]
];

const availabilityOptions = [
  ["available-now", "Available now", "now"],
  ["in-class", "In class · Open later today", "later"],
  ["in-meeting", "Busy / Meeting · Open later today", "later"],
  ["in-lab", "Busy / In lab · Open later today", "later"],
  ["open-later", "Busy · Open later today", "later"],
  ["away", "Away / unavailable", "away"]
];

function getUser() {
  const id = sessionStorage.getItem(USER_KEY);
  return accounts.find(account => account.id === id) || null;
}

function getRequests() {
  const saved = localStorage.getItem(REQUESTS_KEY);
  return saved ? JSON.parse(saved) : [];
}

function saveRequests(requests) {
  localStorage.setItem(REQUESTS_KEY, JSON.stringify(requests));
}

function addOption(select, text, value) {
  const option = document.createElement("option");
  option.textContent = text;
  option.value = value;
  select.appendChild(option);
}

// Demo login and logout
const loginForm = document.querySelector("#demo-login-form");
if (loginForm) {
  loginForm.addEventListener("submit", function (event) {
    event.preventDefault();
    const id = document.querySelector("#login-id").value.trim();
    const password = document.querySelector("#login-password").value;
    const account = accounts.find(item => item.id === id && item.password === password);
    const status = document.querySelector("#login-status");

    if (!account) {
      status.textContent = "ID or password is incorrect.";
      status.className = "login-status is-error";
      return;
    }

    sessionStorage.setItem(USER_KEY, account.id);
    if (account.role === "faculty") {
      window.location.href = "faculty.html";
    } else {
      window.location.href = "../index.html";
    }
  });
}

const user = getUser();
document.querySelectorAll(".login-button").forEach(function (button) {
  if (!user) return;
  button.textContent = "Sign out";
  button.href = "#";
  button.addEventListener("click", function (event) {
    event.preventDefault();
    sessionStorage.removeItem(USER_KEY);
    const loginPage = window.location.pathname.includes("/pages/")
      ? "login.html"
      : "pages/login.html";
    window.location.href = loginPage;
  });
});

// Mobile navigation
document.querySelectorAll(".nav-menu-toggle").forEach(function (toggle) {
  const nav = toggle.closest(".nav-bar");

  toggle.addEventListener("click", function () {
    const open = nav.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", open);
  });

  nav.querySelectorAll(".nav-link").forEach(function (link) {
    link.addEventListener("click", function () {
      nav.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
    });
  });
});

// Dark mode
let darkMode = localStorage.getItem(THEME_KEY) === "dark";
document.body.classList.toggle("dark-mode", darkMode);

document.querySelectorAll(".theme-toggle").forEach(function (button) {
  button.setAttribute("aria-pressed", darkMode);
  button.addEventListener("click", function () {
    darkMode = !darkMode;
    document.body.classList.toggle("dark-mode", darkMode);
    localStorage.setItem(THEME_KEY, darkMode ? "dark" : "light");
  });
});

// Faculty search
const search = document.querySelector("#faculty-search");
const facultyGrid = document.querySelector("#directory-faculty-grid");
if (search && facultyGrid) {
  search.addEventListener("input", function () {
    const text = search.value.toLowerCase();
    let count = 0;

    facultyGrid.querySelectorAll(".faculty-card").forEach(function (card) {
      const match = card.textContent.toLowerCase().includes(text);
      card.classList.toggle("search-hidden", !match);
      if (match) count++;
    });

    const status = document.querySelector("#faculty-search-status");
    if (status) {
      status.textContent = text ? count + " faculty members found." : "";
    }
  });
}

// Department and availability filter buttons
document.querySelectorAll(".status-item").forEach(function (button) {
  button.addEventListener("click", function () {
    if (button.id === "show-available-now") {
      document.querySelector("#availability-now").checked = true;
    } else if (button.id === "show-open-later") {
      document.querySelector("#availability-later").checked = true;
    } else {
      document.querySelector("#availability-all").checked = true;
      document.querySelector("#filter-all").checked = true;
    }
  });
});

// Faculty availability
function getAvailability(id) {
  const saved = JSON.parse(localStorage.getItem(AVAILABILITY_KEY) || "{}");
  return saved[id] || "available-now";
}

function updateFacultyCards() {
  const saved = JSON.parse(localStorage.getItem(AVAILABILITY_KEY) || "{}");
  let nowCount = 0;
  let laterCount = 0;

  document.querySelectorAll(".faculty-card[id]").forEach(function (card) {
    const value = saved[card.id] || "available-now";
    const option = availabilityOptions.find(item => item[0] === value) ||
      availabilityOptions[0];

    card.classList.toggle("available-now", option[2] === "now");
    card.classList.toggle("available-later", option[2] === "later");

    const badge = card.querySelector(".badge.free, .badge.busy");
    if (badge) {
      badge.textContent = "● " + option[1];
      badge.className = "badge " + (option[2] === "now" ? "free" : "busy");
    }
    if (option[2] === "now") nowCount++;
    if (option[2] === "later") laterCount++;
  });

  const now = document.querySelector("#available-now-count");
  const later = document.querySelector("#available-later-count");
  if (now) now.textContent = nowCount;
  if (later) later.textContent = laterCount;
}

const teacherSelect = document.querySelector("#faculty-availability-teacher");
const statusSelect = document.querySelector("#faculty-availability-status");
const saveAvailability = document.querySelector("#save-faculty-availability");

if (teacherSelect && statusSelect && saveAvailability) {
  faculty.forEach(function (item) {
    addOption(teacherSelect, item[1], item[0]);
  });

  availabilityOptions.forEach(function (option) {
    addOption(statusSelect, option[1], option[0]);
  });

  teacherSelect.addEventListener("change", function () {
    const selected = teacherSelect.value;
    statusSelect.disabled = !selected;
    saveAvailability.disabled = !selected;
    if (selected) statusSelect.value = getAvailability(selected);
  });

  saveAvailability.addEventListener("click", function () {
    const saved = JSON.parse(localStorage.getItem(AVAILABILITY_KEY) || "{}");
    saved[teacherSelect.value] = statusSelect.value;
    localStorage.setItem(AVAILABILITY_KEY, JSON.stringify(saved));
    updateFacultyCards();
  });
}
updateFacultyCards();

// Submit doubt requests
const requestForm = document.querySelector("#doubt-request-form");
if (requestForm) {
  const submitButton = document.querySelector("#submit-doubt-button");
  const submitStatus = document.createElement("p");
  submitStatus.id = "request-submit-status";
  submitStatus.className = "request-submit-status";
  requestForm.after(submitStatus);

  if (user && user.role === "student") {
    document.querySelector("#student-name").value = user.name;
    document.querySelector("#roll-no").value = user.rollNo;
  } else if (submitButton) {
    submitButton.disabled = true;
  }

  requestForm.addEventListener("submit", function (event) {
    event.preventDefault();

    if (!user || user.role !== "student") {
      document.querySelector("#request-submit-status").textContent =
        "Please log in as a student before submitting a doubt.";
      return;
    }

    const requests = getRequests();
    requests.unshift({
      id: Date.now(),
      faculty: document.querySelector("#faculty-select").value,
      student: document.querySelector("#student-name").value,
      rollNo: document.querySelector("#roll-no").value,
      doubt: document.querySelector("#doubt-summary").value,
      submittedAt: new Date().toISOString(),
      status: "Submitted",
      response: "",
      studentId: user.id
    });
    saveRequests(requests);
    requestForm.reset();
    document.querySelector("#request-submit-status").textContent =
      "Your doubt was submitted successfully.";
  });
}

// Student requests
function renderStudentRequests() {
  const list = document.querySelector("#saved-request-list");
  const empty = document.querySelector("#saved-request-empty");
  if (!list || !empty) return;

  if (!user || user.role !== "student") {
    list.innerHTML = "";
    empty.hidden = true;
    return;
  }

  const requests = getRequests().filter(request => request.studentId === user.id);
  list.innerHTML = "";

  requests.forEach(function (request) {
    const card = document.createElement("article");
    card.className = "request-card";
    card.innerHTML =
      "<h3>Doubt Request</h3>" +
      "<p><strong>Faculty:</strong> " + request.faculty + "</p>" +
      "<p><strong>Student:</strong> " + request.student + "</p>" +
      "<p><strong>Roll number:</strong> " + request.rollNo + "</p>" +
      "<p><strong>Doubt:</strong> " + request.doubt + "</p>" +
      "<p><strong>Status:</strong> " + request.status + "</p>" +
      (request.response ? "<p><strong>Response:</strong> " + request.response + "</p>" : "");

    if (request.status === "Submitted") {
      const editButton = document.createElement("button");
      editButton.type = "button";
      editButton.textContent = "Edit request";

      const cancelButton = document.createElement("button");
      cancelButton.type = "button";
      cancelButton.textContent = "Cancel request";

      editButton.addEventListener("click", function () {
        const facultyName = prompt("Faculty name:", request.faculty);
        const doubt = prompt("Doubt topic:", request.doubt);
        if (!facultyName || !doubt) return;

        request.faculty = facultyName;
        request.doubt = doubt;
        saveRequests(getRequests().map(item => item.id === request.id ? request : item));
        renderStudentRequests();
      });

      cancelButton.addEventListener("click", function () {
        if (!confirm("Cancel this doubt request?")) return;
        request.status = "Cancelled";
        saveRequests(getRequests().map(item => item.id === request.id ? request : item));
        renderStudentRequests();
      });

      card.appendChild(editButton);
      card.appendChild(cancelButton);
    }
    list.appendChild(card);
  });

  empty.hidden = requests.length > 0;
}
renderStudentRequests();

// Faculty request inbox
function renderFacultyRequests() {
  const list = document.querySelector("#faculty-request-list");
  const count = document.querySelector("#faculty-request-count");
  const empty = document.querySelector("#faculty-empty-state");
  if (!list || !count || !empty) return;

  if (!user || user.role !== "faculty") {
    list.innerHTML = "";
    count.textContent = "0";
    empty.hidden = true;
    return;
  }

  const requests = getRequests();
  count.textContent = requests.length;
  list.innerHTML = "";

  requests.forEach(function (request, index) {
    const card = document.createElement("article");
    card.className = "faculty-request-card";

    const topLine = document.createElement("div");
    topLine.className = "faculty-request-topline";
    const requestNumber = document.createElement("span");
    requestNumber.className = "faculty-request-number";
    requestNumber.textContent = "REQUEST #" + (index + 1);
    const statusBadge = document.createElement("span");
    statusBadge.className = "faculty-request-status " +
      request.status.toLowerCase().replace(/\s+/g, "-");
    statusBadge.textContent = request.status;
    topLine.append(requestNumber, statusBadge);
    card.appendChild(topLine);

    const student = document.createElement("h3");
    student.textContent = request.student;
    card.appendChild(student);

    const details = document.createElement("p");
    details.className = "faculty-request-details";
    details.textContent = "Roll number: " + request.rollNo +
      " · Faculty: " + request.faculty;
    card.appendChild(details);

    const doubtLabel = document.createElement("p");
    doubtLabel.className = "faculty-request-doubt-label";
    doubtLabel.textContent = "Student's doubt";
    card.appendChild(doubtLabel);

    const doubt = document.createElement("p");
    doubt.className = "faculty-request-doubt";
    doubt.textContent = request.doubt;
    card.appendChild(doubt);

    if (request.submittedAt) {
      const submittedAt = new Date(request.submittedAt);
      if (!Number.isNaN(submittedAt.getTime())) {
        const date = document.createElement("p");
        date.className = "faculty-request-date";
        date.textContent = "Submitted " + submittedAt.toLocaleString();
        card.appendChild(date);
      }
    }

    const controls = document.createElement("div");
    controls.className = "faculty-request-controls";

    const statusLabel = document.createElement("label");
    statusLabel.textContent = "Status";
    const statusSelect = document.createElement("select");
    statusSelect.className = "faculty-status";
    ["Submitted", "In progress", "Answered", "Cancelled", "Cleared"]
      .forEach(status => addOption(statusSelect, status, status));
    statusSelect.value = request.status;
    statusLabel.appendChild(statusSelect);
    controls.appendChild(statusLabel);

    const responseLabel = document.createElement("label");
    responseLabel.textContent = "Teacher response";
    const response = document.createElement("textarea");
    response.className = "faculty-response";
    response.rows = 3;
    response.value = request.response || "";
    responseLabel.appendChild(response);
    controls.appendChild(responseLabel);

    const saveButton = document.createElement("button");
    saveButton.className = "faculty-request-save";
    saveButton.type = "button";
    saveButton.textContent = "Save update";
    controls.appendChild(saveButton);

    const removeButton = document.createElement("button");
    removeButton.className = "faculty-request-remove";
    removeButton.type = "button";
    removeButton.textContent = "Remove request";
    controls.appendChild(removeButton);
    card.appendChild(controls);

    saveButton.addEventListener("click", function () {
      const status = statusSelect.value;
      if (status === "Cleared") {
        removeRequest(request.id);
        return;
      }
      request.status = status;
      request.response = response.value;
      saveRequests(getRequests().map(item => item.id === request.id ? request : item));
      statusBadge.className = "faculty-request-status " +
        status.toLowerCase().replace(/\s+/g, "-");
      statusBadge.textContent = status;
      renderStudentRequests();
    });

    removeButton.addEventListener("click", function () {
      removeRequest(request.id);
    });

    list.appendChild(card);
  });

  empty.hidden = requests.length > 0;
}

function removeRequest(id) {
  if (!confirm("Remove this doubt request?")) return;
  saveRequests(getRequests().filter(request => request.id !== id));
  renderFacultyRequests();
  renderStudentRequests();
}
renderFacultyRequests();

// Role access for student and faculty pages
const rolePage = document.querySelector(".request-list") ? "student" :
  document.querySelector(".faculty-workspace") ? "faculty" : null;

if (rolePage) {
  const main = document.querySelector("main");
  const content = Array.from(main.children);
  const status = document.createElement("section");
  status.className = "account-status";

  if (!user || user.role !== rolePage) {
    status.innerHTML = "<p>Please sign in with the correct demo account.</p>" +
      "<a class='login-button' href='login.html'>Sign in</a>";
    content.forEach(function (element) {
      element.hidden = true;
    });
  } else {
    status.innerHTML = "<p>Signed in as " + user.name + ".</p>";
  }
  main.insertBefore(status, main.firstChild);
}
