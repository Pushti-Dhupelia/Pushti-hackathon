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

  function parseBoolParam(params, key) {
    if (!params || !params.has(key)) return false;
    const v = String(params.get(key) ?? "").toLowerCase();
    if (v === "") return true;
    return v === "1" || v === "true" || v === "yes" || v === "on";
  }

  function createGuestSession() {
    const id = (window.Store?.uid ? window.Store.uid("guest") : `guest_${Date.now()}`);
    return { userId: id, email: "guest@ims.local", name: "Guest", guest: true };
  }

  function loginAsGuest() {
    const session = createGuestSession();
    setSession(session);
    goto("dashboard.html");
  }

  function initAuth(options = {}) {
    const container = document.getElementById("container");
    if (!container) return;

    const allowGuest = options.allowGuest !== false;

    const signUpBtn = document.getElementById("signUp");
    const signInBtn = document.getElementById("signIn");

    const createAccountBtn = document.getElementById("createAccountBtn");
    const loginBtn = document.getElementById("signInBtn");
    const guestBtn = document.getElementById("guestBtn");
    const forgotBtn = document.getElementById("forgotBtn");
    const resetWrap = document.getElementById("resetWrap");
    const sendOtpBtn = document.getElementById("sendOtpBtn");
    const resetPwBtn = document.getElementById("resetPwBtn");
    const resetBackBtn = document.getElementById("resetBackBtn");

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
    const urlParams = (() => {
      try {
        return new URLSearchParams(window.location.search);
      } catch {
        return null;
      }
    })();

    const urlMode = (() => {
      try {
        return String(urlParams?.get("mode") || "").toLowerCase();
      } catch {
        return "";
      }
    })();
    if (urlMode === "signup") showSignup();
    else showLogin();

    if (allowGuest && (parseBoolParam(urlParams, "guest") || parseBoolParam(urlParams, "noauth"))) {
      loginAsGuest();
      return;
    }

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

    if (guestBtn && allowGuest) {
      guestBtn.addEventListener("click", () => loginAsGuest());
    } else if (guestBtn) {
      guestBtn.style.display = "none";
    }

    function setResetOpen(open) {
      if (!resetWrap) return;
      const emailEl = document.getElementById("loginEmail");
      const passwordEl = document.getElementById("loginPassword");
      const signInEl = document.getElementById("signInBtn");
      const loginStatus = document.getElementById("loginStatus");
      const resetStatus = document.getElementById("resetStatus");
      clearStatus(loginStatus);
      clearStatus(resetStatus);

      resetWrap.hidden = !open;

      if (emailEl) emailEl.style.display = open ? "none" : "";
      if (passwordEl) passwordEl.style.display = open ? "none" : "";
      if (signInEl) signInEl.style.display = open ? "none" : "";
      if (guestBtn) guestBtn.style.display = open ? "none" : "";
      if (forgotBtn) forgotBtn.style.display = open ? "none" : "";

      if (open) {
        const resetEmail = document.getElementById("resetEmail");
        if (resetEmail && emailEl && !String(resetEmail.value || "").trim()) resetEmail.value = String(emailEl.value || "");
        resetEmail?.focus?.();
      } else {
        emailEl?.focus?.();
      }
    }

    if (forgotBtn && resetWrap) {
      forgotBtn.addEventListener("click", () => setResetOpen(true));
    }
    if (resetBackBtn && resetWrap) {
      resetBackBtn.addEventListener("click", () => setResetOpen(false));
    }

    if (sendOtpBtn && resetWrap) {
      sendOtpBtn.addEventListener("click", () => {
        const email = String(document.getElementById("resetEmail")?.value || "").trim().toLowerCase();
        const resetStatus = document.getElementById("resetStatus");
        clearStatus(resetStatus);

        if (!email) {
          setStatus(resetStatus, "err", "Enter your email.");
          return;
        }
        if (!window.Store?.requestPasswordReset) {
          setStatus(resetStatus, "err", "Password reset is unavailable (Store not loaded).");
          return;
        }
        const res = window.Store.requestPasswordReset(email);
        if (!res.ok) {
          setStatus(resetStatus, "err", res.message || "Failed to send OTP.");
          return;
        }
        // Demo-only: we show OTP on screen because there is no email/SMS backend.
        setStatus(resetStatus, "ok", `OTP sent (demo): ${res.code} (expires in 5 min)`);
      });
    }

    if (resetPwBtn && resetWrap) {
      resetPwBtn.addEventListener("click", () => {
        const email = String(document.getElementById("resetEmail")?.value || "").trim().toLowerCase();
        const otp = String(document.getElementById("resetOtp")?.value || "").trim();
        const newPassword = String(document.getElementById("resetNewPassword")?.value || "");
        const resetStatus = document.getElementById("resetStatus");
        clearStatus(resetStatus);

        if (!email || !otp || !newPassword) {
          setStatus(resetStatus, "err", "Enter email, OTP, and new password.");
          return;
        }
        if (!window.Store?.resetPasswordWithOtp) {
          setStatus(resetStatus, "err", "Password reset is unavailable (Store not loaded).");
          return;
        }
        const res = window.Store.resetPasswordWithOtp(email, otp, newPassword);
        if (!res.ok) {
          setStatus(resetStatus, "err", res.message || "Failed to reset password.");
          return;
        }

        setStatus(resetStatus, "ok", "Password updated. You can sign in now.");
        const loginEmail = document.getElementById("loginEmail");
        if (loginEmail) loginEmail.value = email;
        const loginPw = document.getElementById("loginPassword");
        if (loginPw) loginPw.value = "";
        const resetOtp = document.getElementById("resetOtp");
        const resetNew = document.getElementById("resetNewPassword");
        if (resetOtp) resetOtp.value = "";
        if (resetNew) resetNew.value = "";
        setTimeout(() => setResetOpen(false), 600);
      });
    }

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

        if (resetWrap && !resetWrap.hidden) return;

        const email = String(document.getElementById("loginEmail")?.value || "").trim().toLowerCase();
        const password = String(document.getElementById("loginPassword")?.value || "");
        const status = document.getElementById("loginStatus");
        clearStatus(status);

        // Allow continuing without credentials (guest mode) when both are blank.
        if (!email && !password) {
          loginAsGuest();
          return;
        }
        if (!email || !password) {
          setStatus(status, "err", "Enter both email and password, or continue as guest.");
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
