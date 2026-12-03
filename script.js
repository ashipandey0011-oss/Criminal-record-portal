document.addEventListener("DOMContentLoaded", function () {
  // 1. Show logged-in officer name in the top navigation bar
  var navUserStatus = document.getElementById("navUserStatus");
  var isLoggedIn = localStorage.getItem("crms_logged_in");
  var activeName = localStorage.getItem("crms_active_name");

  if (navUserStatus && isLoggedIn === "true" && activeName) {
    navUserStatus.textContent = "Signed in: " + activeName;
  }

  // 2. Records Page: Live Search and Status Filter
  var searchInput = document.getElementById("searchInput");
  var statusFilter = document.getElementById("statusFilter");
  var tableBody = document.getElementById("recordsTableBody");
  var recordCount = document.getElementById("recordCount");
  var noResults = document.getElementById("noResults");

  function filterRecords() {
    if (!tableBody) return;

    var query = searchInput.value.toLowerCase().trim();
    var selectedStatus = statusFilter.value.toLowerCase();
    var rows = tableBody.getElementsByTagName("tr");
    var visibleTotal = 0;

    for (var i = 0; i < rows.length; i++) {
      var rowText = rows[i].textContent.toLowerCase();
      var rowStatus = rows[i].getAttribute("data-status").toLowerCase();

      var matchesText = rowText.indexOf(query) !== -1;
      var matchesStatus = selectedStatus === "all" || rowStatus === selectedStatus;

      if (matchesText && matchesStatus) {
        rows[i].style.display = "";
        visibleTotal++;
      } else {
        rows[i].style.display = "none";
      }
    }

    if (recordCount) {
      recordCount.textContent = "Showing " + visibleTotal + " record" + (visibleTotal === 1 ? "" : "s");
    }

    if (noResults) {
      if (visibleTotal === 0) {
        noResults.classList.remove("hidden");
      } else {
        noResults.classList.add("hidden");
      }
    }
  }

  if (searchInput && statusFilter) {
    searchInput.addEventListener("input", filterRecords);
    statusFilter.addEventListener("change", filterRecords);
  }

  // 3. Cases Page: Division Filter Buttons & Expandable Case Notes
  var filterButtons = document.querySelectorAll(".filter-btn");
  var caseCards = document.querySelectorAll(".case-card");

  for (var b = 0; b < filterButtons.length; b++) {
    filterButtons[b].addEventListener("click", function () {
      for (var k = 0; k < filterButtons.length; k++) {
        filterButtons[k].classList.remove("active");
      }
      this.classList.add("active");

      var chosenCategory = this.getAttribute("data-filter");

      for (var c = 0; c < caseCards.length; c++) {
        var cardCategory = caseCards[c].getAttribute("data-category");
        if (chosenCategory === "all" || cardCategory === chosenCategory) {
          caseCards[c].style.display = "";
        } else {
          caseCards[c].style.display = "none";
        }
      }
    });
  }

  var toggleButtons = document.querySelectorAll(".toggle-notes-btn");
  for (var t = 0; t < toggleButtons.length; t++) {
    toggleButtons[t].addEventListener("click", function () {
      var card = this.parentElement;
      var notesDiv = card.querySelector(".case-notes");

      if (notesDiv.classList.contains("hidden")) {
        notesDiv.classList.remove("hidden");
        this.textContent = "Hide Case Notes";
      } else {
        notesDiv.classList.add("hidden");
        this.textContent = "Show Case Notes";
      }
    });
  }

  // 4. Register Page: Validation & Plain-Text Browser Storage
  var registerForm = document.getElementById("registerForm");
  var registerMessage = document.getElementById("registerMessage");

  function showMessage(box, text, type) {
    box.textContent = text;
    box.className = "alert " + (type === "success" ? "alert-success" : "alert-error");
  }

  if (registerForm) {
    registerForm.addEventListener("submit", function (event) {
      event.preventDefault();

      var fullName = document.getElementById("regName").value.trim();
      var badgeId = document.getElementById("regBadge").value.trim();
      var email = document.getElementById("regEmail").value.trim().toLowerCase();
      var password = document.getElementById("regPassword").value;
      var confirmPassword = document.getElementById("regConfirm").value;

      if (!fullName || !badgeId || !email || !password || !confirmPassword) {
        showMessage(registerMessage, "Please fill in all required fields.", "error");
        return;
      }

      if (email.indexOf("@") === -1 || email.indexOf(".") === -1) {
        showMessage(registerMessage, "Please enter a valid email address.", "error");
        return;
      }

      if (password.length < 6) {
        showMessage(registerMessage, "Password must be at least 6 characters long.", "error");
        return;
      }

      if (password !== confirmPassword) {
        showMessage(registerMessage, "Passwords do not match.", "error");
        return;
      }

      // Save each field as a plain text key in localStorage
      localStorage.setItem("crms_user_name", fullName);
      localStorage.setItem("crms_user_badge", badgeId);
      localStorage.setItem("crms_user_email", email);
      localStorage.setItem("crms_user_password", password);

      showMessage(registerMessage, "Registration successful! You can now sign in on the Login page.", "success");
      registerForm.reset();
    });
  }

  // 5. Login Page: Credential Verification & Session Toggle
  var loginForm = document.getElementById("loginForm");
  var loginMessage = document.getElementById("loginMessage");
  var loginBox = document.getElementById("loginBox");
  var dashboardBox = document.getElementById("dashboardBox");
  var welcomeOfficer = document.getElementById("welcomeOfficer");
  var welcomeBadge = document.getElementById("welcomeBadge");
  var logoutBtn = document.getElementById("logoutBtn");

  function displayLoggedInState() {
    if (!loginBox || !dashboardBox) return;

    var signedName = localStorage.getItem("crms_active_name");
    var signedBadge = localStorage.getItem("crms_active_badge");

    loginBox.classList.add("hidden");
    dashboardBox.classList.remove("hidden");
    welcomeOfficer.textContent = "Welcome, " + signedName;
    welcomeBadge.textContent = "Badge ID: " + signedBadge;

    if (navUserStatus) {
      navUserStatus.textContent = "Signed in: " + signedName;
    }
  }

  if (loginBox && dashboardBox && isLoggedIn === "true") {
    displayLoggedInState();
  }

  if (loginForm) {
    loginForm.addEventListener("submit", function (event) {
      event.preventDefault();

      var enteredEmail = document.getElementById("loginEmail").value.trim().toLowerCase();
      var enteredPassword = document.getElementById("loginPassword").value;

      if (!enteredEmail || !enteredPassword) {
        showMessage(loginMessage, "Please enter both email and password.", "error");
        return;
      }

      var savedEmail = localStorage.getItem("crms_user_email");
      var savedPassword = localStorage.getItem("crms_user_password");
      var savedName = localStorage.getItem("crms_user_name");
      var savedBadge = localStorage.getItem("crms_user_badge");

      // Check registered user first, then fall back to built-in demo account
      if (enteredEmail === savedEmail && enteredPassword === savedPassword) {
        localStorage.setItem("crms_logged_in", "true");
        localStorage.setItem("crms_active_name", savedName);
        localStorage.setItem("crms_active_badge", savedBadge);
        displayLoggedInState();
      } else if (enteredEmail === "admin@crms.gov" && enteredPassword === "admin123") {
        localStorage.setItem("crms_logged_in", "true");
        localStorage.setItem("crms_active_name", "Chief Admin");
        localStorage.setItem("crms_active_badge", "ADM-0001");
        displayLoggedInState();
      } else {
        showMessage(loginMessage, "Invalid email or password. Register first or use the demo account below.", "error");
      }
    });
  }

  if (logoutBtn) {
    logoutBtn.addEventListener("click", function () {
      localStorage.removeItem("crms_logged_in");
      localStorage.removeItem("crms_active_name");
      localStorage.removeItem("crms_active_badge");

      dashboardBox.classList.add("hidden");
      loginBox.classList.remove("hidden");
      if (loginForm) loginForm.reset();
      if (loginMessage) loginMessage.className = "alert hidden";
      if (navUserStatus) navUserStatus.textContent = "";
    });
  }
});