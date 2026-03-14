const Auth = (() => {
  function setStatus(el, type, msg) {
    if (!el) return;
    el.className = `status ${type || ""}`.trim();
    el.textContent = msg || "";
    el.style.display = msg ? "block" : "none";
  }

  function clearStatus(el) {
    if (!el) return;
    el.className = "status";
    el.textContent = "";
    el.style.display = "none";
  }

  function goto(path) {
    window.location.href = path;
  }

  function getStoreUsers() {
    try {
      return window.Store?.getUsers ? window.Store.getUsers() : [];
    } catch {
      return [];
    }
  }

  function setStoreUsers(users) {
    try {
      if (window.Store?.setUsers) window.Store.setUsers(users);
    } catch {
      // ignore
    }
  }

  function setSession(session) {
    try {
      if (window.Store?.setSession) {
        window.Store.setSession(session);
        return;
      }
    } catch {
      // ignore
    }
    try {
      localStorage.setItem("ims_session", JSON.stringify(session));
    } catch {
      // ignore
    }
  }

  function getSession() {
    try {
      if (window.Store?.getSession) return window.Store.getSession();
    } catch {
      // ignore
    }
    try {
      const raw = localStorage.getItem("ims_session");
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function initAuth() {
    const container = document.getElementById("container");
    if (!container) return;

    const signUpBtn = document.getElementById("signUp");
    const signInBtn = document.getElementById("signIn");

    const createAccountBtn = document.getElementById("createAccountBtn");
    const loginBtn = document.getElementById("signInBtn");

    const overlayRight = document.querySelector(".overlay-right");
    const overlayLeft = document.querySelector(".overlay-left");

    function showSignup() {
      container.classList.add("right-panel-active");
      // accessibility: disable non-visible form
      const signInContainer = container.querySelector(".sign-in-container");
      const signUpContainer = container.querySelector(".sign-up-container");
      if (signInContainer) signInContainer.setAttribute("inert", "");
      if (signUpContainer) signUpContainer.removeAttribute("inert");
    }

    function showLogin() {
      container.classList.remove("right-panel-active");
      const signInContainer = container.querySelector(".sign-in-container");
      const signUpContainer = container.querySelector(".sign-up-container");
      if (signUpContainer) signUpContainer.setAttribute("inert", "");
      if (signInContainer) signInContainer.removeAttribute("inert");
    }

    // Initial mode
    const urlMode = (() => {
      try {
        return String(new URLSearchParams(window.location.search).get("mode") || "").toLowerCase();
      } catch {
        return "";
      }
    })();
    if (urlMode === "signup") showSignup();
    else showLogin();

    /* BUTTON EVENTS */
    if (signUpBtn)
      signUpBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        showSignup();
      });

    if (signInBtn)
      signInBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        showLogin();
      });

    /* FORM BUTTON EVENTS */
    if (createAccountBtn)
      createAccountBtn.addEventListener("click", () => {
        showSignup();
      });

    if (loginBtn)
      loginBtn.addEventListener("click", () => {
        showLogin();
      });

    /* PANEL CLICK EVENTS */
    if (overlayRight) overlayRight.addEventListener("click", showSignup);
    if (overlayLeft) overlayLeft.addEventListener("click", showLogin);

    /* MOBILE SWIPE SUPPORT */
    let startX = 0;

    container.addEventListener(
      "touchstart",
      (e) => {
        startX = e.touches[0].clientX;
      },
      { passive: true }
    );

    container.addEventListener(
      "touchend",
      (e) => {
        const endX = e.changedTouches[0].clientX;

        if (startX - endX > 50) showSignup();
        if (endX - startX > 50) showLogin();
      },
      { passive: true }
    );

    /* LOGIN FORM */
    const loginForm = document.getElementById("loginForm");
    if (loginForm) {
      loginForm.addEventListener("submit", (e) => {
        e.preventDefault();

        const email = String(document.getElementById("loginEmail")?.value || "").trim().toLowerCase();
        const password = String(document.getElementById("loginPassword")?.value || "");
        const status = document.getElementById("loginStatus");
        clearStatus(status);

        if (!email || !password) {
          setStatus(status, "err", "Please enter email and password.");
          return;
        }

        let user = null;
        try {
          const raw = localStorage.getItem(email);
          if (raw) {
            const parsed = JSON.parse(raw);
            if (parsed && String(parsed.password || "") === password) user = parsed;
          }
        } catch {
          // ignore
        }

        if (!user) {
          const users = getStoreUsers();
          user = users.find((u) => String(u.email || "").toLowerCase() === email && String(u.password || "") === password) || null;
        }

        if (user) {
          setStatus(status, "ok", "Login successful");
          setSession({ userId: user.id || email, email: user.email || email, name: user.name || email });
          setTimeout(() => goto("dashboard.html"), 900);
        } else {
          setStatus(status, "err", "Invalid email or password");
        }
      });
    }

    /* SIGNUP FORM */
    const signupForm = document.getElementById("signupForm");
    if (signupForm) {
      signupForm.addEventListener("submit", (e) => {
        e.preventDefault();

        const name = String(document.getElementById("signupName")?.value || "").trim();
        const email = String(document.getElementById("signupEmail")?.value || "").trim().toLowerCase();
        const password = String(document.getElementById("signupPassword")?.value || "");
        const status = document.getElementById("signupStatus");
        clearStatus(status);

        if (!name || !email || !password) {
          setStatus(status, "err", "Please fill all fields.");
          return;
        }

        // Save per-email record (reference behavior)
        try {
          localStorage.setItem(email, JSON.stringify({ name, email, password }));
        } catch {
          // ignore
        }

        // Also store in Store users list so the rest of the app can keep working
        const users = getStoreUsers();
        const exists = users.some((u) => String(u.email || "").toLowerCase() === email);
        if (!exists) {
          const id = (window.Store?.uid ? window.Store.uid("user") : `user_${Date.now()}`);
          users.unshift({ id, name, email, password });
          setStoreUsers(users);
        }

        setStatus(status, "ok", "Account created successfully");
        signupForm.reset();
      });
    }

    // If already logged in, go dashboard
    if (getSession()) goto("dashboard.html");
  }

  return { initAuth };
})();

// Make it available like before
window.Auth = Auth;

