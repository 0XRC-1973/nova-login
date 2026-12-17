import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import {
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  sendPasswordResetEmail,
  signInWithPopup,
  GoogleAuthProvider,
  GithubAuthProvider,
  signOut,
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";

// ==========================================
// 1. APNA FIREBASE CONFIG YAHAN PASTE KARO
// ==========================================
const firebaseConfig = {
  apiKey: "AIzaSyDAtSF8_FUiHtaq-o3FTkGQvXZZLf33Rbo",
  authDomain: "nova-login-2bb0f.firebaseapp.com",
  projectId: "nova-login-2bb0f",
  storageBucket: "nova-login-2bb0f.firebasestorage.app",
  messagingSenderId: "930710924548",
  appId: "1:930710924548:web:822a9e1eeb2081e82e3451"
};


const isFirebaseConfigured = !firebaseConfig.apiKey.startsWith("YOUR_");
const app = isFirebaseConfigured ? initializeApp(firebaseConfig) : null;
const auth = app ? getAuth(app) : null;

// DOM Elements
const authCard = document.getElementById("authCard");
const profileCard = document.getElementById("profileCard");
const cardTitle = document.getElementById("cardTitle");
const cardSubtitle = document.getElementById("cardSubtitle");
const form = document.getElementById("authForm");
const nameField = document.getElementById("nameField");
const passwordField = document.getElementById("passwordField");
const fullNameInput = document.getElementById("fullName");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const togglePassword = document.getElementById("togglePassword");
const eyeIcon = document.getElementById("eyeIcon");
const resetLink = document.getElementById("resetLink");
const socialWrap = document.getElementById("socialWrap");
const googleBtn = document.getElementById("googleBtn");
const githubBtn = document.getElementById("githubBtn");
const footerSwitch = document.getElementById("footerSwitch");
const dock = document.getElementById("dock");
const cta = document.getElementById("submitBtn");
const bandPath = document.querySelector("[data-band-line]");
const statusText = document.getElementById("statusText");

// Profile DOM
const userAvatar = document.getElementById("userAvatar");
const userName = document.getElementById("userName");
const userEmail = document.getElementById("userEmail");
const userProvider = document.getElementById("userProvider");
const signOutBtn = document.getElementById("signOutBtn");

// ==========================================
// 2. MODE MANAGEMENT (signin | signup | reset)
// ==========================================
let mode = "signin";
let isValid = false;
let isLoading = false;

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function setStatus(message, type = "neutral") {
  statusText.classList.remove("is-ready", "is-error");
  if (type === "ready") statusText.classList.add("is-ready");
  if (type === "error") statusText.classList.add("is-error");
  statusText.innerHTML = `<span class="status__dot"></span>${message}`;
}

function setMode(nextMode) {
  mode = nextMode;
  target.x = 0;
  target.y = 0;
  target.rot = 0;

  if (mode === "signin") {
    cardTitle.textContent = "Welcome back";
    cardSubtitle.textContent = "Fill both fields and the button will finally sit still for you.";
    nameField.classList.add("is-hidden");
    passwordField.classList.remove("is-hidden");
    socialWrap.classList.remove("is-hidden");
    cta.textContent = "Sign in";
    footerSwitch.innerHTML = `New here? <button type="button" class="link-inline" id="modeSwitchBtn">Create account</button>`;
  } else if (mode === "signup") {
    cardTitle.textContent = "Create account";
    cardSubtitle.textContent = "Fill in your details to calm the button and get started.";
    nameField.classList.remove("is-hidden");
    passwordField.classList.remove("is-hidden");
    socialWrap.classList.remove("is-hidden");
    cta.textContent = "Create account";
    footerSwitch.innerHTML = `Already have an account? <button type="button" class="link-inline" id="modeSwitchBtn">Sign in</button>`;
  } else if (mode === "reset") {
    cardTitle.textContent = "Reset password";
    cardSubtitle.textContent = "Enter your email and we will send you a reset link.";
    nameField.classList.add("is-hidden");
    passwordField.classList.add("is-hidden");
    socialWrap.classList.add("is-hidden");
    cta.textContent = "Send reset link";
    footerSwitch.innerHTML = `Remembered it? <button type="button" class="link-inline" id="modeSwitchBtn">Back to sign in</button>`;
  }

  document.getElementById("modeSwitchBtn").addEventListener("click", () => {
    setMode(mode === "signin" ? "signup" : "signin");
  });

  checkValidity();
}

resetLink.addEventListener("click", () => setMode("reset"));
document.getElementById("modeSwitchBtn").addEventListener("click", () => setMode("signup"));

// ==========================================
// 3. VALIDATION + PASSWORD EYE TOGGLE
// ==========================================
function checkValidity() {
  const nameOk = fullNameInput.value.trim().length >= 2;
  const emailOk = emailRegex.test(emailInput.value.trim());
  const passOk = passwordInput.value.length >= 8;

  if (mode === "signin") isValid = emailOk && passOk;
  if (mode === "signup") isValid = nameOk && emailOk && passOk;
  if (mode === "reset") isValid = emailOk;

  cta.setAttribute("aria-disabled", String(!isValid));
  cta.classList.toggle("is-ready", isValid);

  if (isValid) {
    setStatus("All set — the button is calm now.", "ready");
    target.x = 0;
    target.y = 0;
    target.rot = 0;
  } else {
    const hint =
      mode === "reset"
        ? "Enter a valid email to calm it down."
        : mode === "signup"
        ? "Fill all fields (min. 8 char password) to calm it."
        : "Fill both fields to calm it down.";
    setStatus(hint, "neutral");
  }
}

[fullNameInput, emailInput, passwordInput].forEach((el) =>
  el.addEventListener("input", checkValidity)
);

togglePassword.addEventListener("click", () => {
  const isHidden = passwordInput.type === "password";
  passwordInput.type = isHidden ? "text" : "password";

  eyeIcon.innerHTML = isHidden
    ? `<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"></path>
       <circle cx="12" cy="12" r="3"></circle>`
    : `<path d="M3 3l18 18"></path>
       <path d="M10.6 10.6a2.5 2.5 0 0 0 3.5 3.5"></path>
       <path d="M9.9 5.2A10.4 10.4 0 0 1 12 5c5 0 9 4 10 7a11.7 11.7 0 0 1-3.2 4.4"></path>
       <path d="M6.6 6.6C4.2 8.1 2.7 10.3 2 12c1 3 5 7 10 7 1.4 0 2.7-.3 3.9-.8"></path>`;
});

// ==========================================
// 4. CATCH THE BUTTON PHYSICS (Desktop + Mobile/Tablet)
// ==========================================
const current = { x: 0, y: 0, rot: 0 };
const target = { x: 0, y: 0, rot: 0 };
const clamp = (val, min, max) => Math.min(Math.max(val, min), max);

function getBounds() {
  const rect = dock.getBoundingClientRect();
  const hw = cta.offsetWidth / 2;
  const hh = cta.offsetHeight / 2;
  const pad = 10;
  return {
    rect,
    hw,
    hh,
    maxX: Math.max(0, rect.width / 2 - hw - pad),
    maxY: Math.max(0, rect.height / 2 - hh - pad),
  };
}

// Desktop mouse chase
function evadePointer(clientX, clientY) {
  if (isValid || isLoading) return;

  const { rect, hw, hh, maxX, maxY } = getBounds();
  const mx = clientX - (rect.left + rect.width / 2);
  const my = clientY - (rect.top + rect.height / 2);

  const dx = current.x - mx;
  const dy = current.y - my;

  const ex = Math.max(Math.abs(dx) - hw, 0);
  const ey = Math.max(Math.abs(dy) - hh, 0);
  const edgeDist = Math.hypot(ex, ey);

  const triggerRadius = 46;
  if (edgeDist < triggerRadius) {
    const push = (triggerRadius - edgeDist) * 1.45 + 24;
    const angle = Math.atan2(dy || (Math.random() - 0.5), dx || (Math.random() - 0.5));

    let nx = current.x + Math.cos(angle) * push;
    let ny = current.y + Math.sin(angle) * push;

    const spillX = Math.max(0, Math.abs(nx) - maxX);
    const spillY = Math.max(0, Math.abs(ny) - maxY);

    nx = clamp(nx + spillY * 0.9 * (dx >= 0 ? -1 : 1), -maxX, maxX);
    ny = clamp(ny + spillX * 0.9 * (dy >= 0 ? -1 : 1), -maxY, maxY);

    target.x = nx;
    target.y = ny;
    target.rot = clamp((nx - current.x) * 0.14, -9, 9);
  }
}

// Mobile / Tablet tap jump
function jumpAway() {
  if (isValid || isLoading) return;

  const { maxX, maxY } = getBounds();
  const dirX = current.x >= 0 ? -1 : 1;
  const nx = dirX * (maxX * (0.65 + Math.random() * 0.35));
  const ny = (Math.random() * 2 - 1) * maxY;

  target.x = clamp(nx, -maxX, maxX);
  target.y = clamp(ny, -maxY, maxY);
  target.rot = clamp((target.x - current.x) * 0.12, -10, 10);
}

// Desktop mouse hover
dock.addEventListener("pointermove", (e) => {
  if (e.pointerType === "mouse") {
    evadePointer(e.clientX, e.clientY);
  }
});

// Mobile / Tablet touch + click fallback
cta.addEventListener("pointerdown", (e) => {
  if (e.pointerType !== "mouse" && !isValid && !isLoading) {
    e.preventDefault();
    jumpAway();
  }
});

cta.addEventListener("click", (e) => {
  if (!isValid && !isLoading) {
    e.preventDefault();
    jumpAway();
  }
});

// Mouse bahar jane par center aaye
dock.addEventListener("pointerleave", (e) => {
  if (e.pointerType === "mouse") {
    target.x = 0;
    target.y = 0;
    target.rot = 0;
  }
});

// Keyboard Tab par center aaye
window.addEventListener("keydown", (e) => {
  if (e.key === "Tab") {
    target.x = 0;
    target.y = 0;
    target.rot = 0;
  }
});

// Animation loop + elastic SVG tether
function tick() {
  const ease = 0.18;
  current.x += (target.x - current.x) * ease;
  current.y += (target.y - current.y) * ease;
  current.rot += (target.rot - current.rot) * ease;

  cta.style.setProperty("--x", `${current.x.toFixed(2)}px`);
  cta.style.setProperty("--y", `${current.y.toFixed(2)}px`);
  cta.style.setProperty("--rot", `${current.rot.toFixed(2)}deg`);

  const moved = Math.hypot(current.x, current.y) > 2;
  dock.classList.toggle("is-chasing", moved && !isValid);

  const cx = dock.clientWidth / 2;
  const cy = dock.clientHeight / 2;
  const bx = cx + current.x;
  const by = cy + current.y;
  const midX = (cx + bx) / 2;
  const midY = (cy + by) / 2 + current.x * 0.06;

  bandPath.setAttribute("d", `M ${cx} ${cy} Q ${midX} ${midY} ${bx} ${by}`);

  requestAnimationFrame(tick);
}

requestAnimationFrame(tick);
// ==========================================
// 5. FIREBASE AUTH HANDLERS
// ==========================================
function formatFirebaseError(code) {
  const map = {
    "auth/invalid-credential": "Invalid email or password.",
    "auth/user-not-found": "No account found with this email.",
    "auth/wrong-password": "Incorrect password.",
    "auth/email-already-in-use": "Email is already registered. Try signing in.",
    "auth/weak-password": "Password should be at least 8 characters.",
    "auth/popup-closed-by-user": "Sign-in popup was closed.",
    "auth/unauthorized-domain": "Add this domain in Firebase Auth → Settings → Authorized domains.",
    "auth/account-exists-with-different-credential":
      "Account already exists with another sign-in provider.",
    "auth/operation-not-allowed": "Enable this provider in Firebase Authentication Console.",
  };
  return map[code] || `Auth error: ${code || "Something went wrong"}`;
}

function setLoading(state, label) {
  isLoading = state;
  cta.disabled = state;
  if (label) cta.textContent = label;
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  checkValidity();

  if (!isValid) {
    if (mode === "signup" && fullNameInput.value.trim().length < 2) fullNameInput.focus();
    else if (!emailRegex.test(emailInput.value.trim())) emailInput.focus();
    else passwordInput.focus();
    return;
  }

  if (!auth) {
    setStatus("Paste your firebaseConfig in app.js first.", "error");
    return;
  }

  const email = emailInput.value.trim();
  const password = passwordInput.value;

  try {
    if (mode === "signin") {
      setLoading(true, "Signing in...");
      await signInWithEmailAndPassword(auth, email, password);
    } else if (mode === "signup") {
      setLoading(true, "Creating...");
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(cred.user, { displayName: fullNameInput.value.trim() });
      renderProfile(cred.user);
    } else if (mode === "reset") {
      setLoading(true, "Sending...");
      await sendPasswordResetEmail(auth, email);
      setStatus("Reset link sent! Check your inbox or spam folder.", "ready");
    }
  } catch (err) {
    setStatus(formatFirebaseError(err.code), "error");
  } finally {
    setLoading(
      false,
      mode === "signin" ? "Sign in" : mode === "signup" ? "Create account" : "Send reset link"
    );
  }
});

async function handleProviderLogin(provider) {
  if (!auth) {
    setStatus("Paste your firebaseConfig in app.js first.", "error");
    return;
  }
  try {
    setStatus("Opening sign-in popup...", "neutral");
    await signInWithPopup(auth, provider);
  } catch (err) {
    setStatus(formatFirebaseError(err.code), "error");
  }
}

googleBtn.addEventListener("click", () => handleProviderLogin(new GoogleAuthProvider()));
githubBtn.addEventListener("click", () => handleProviderLogin(new GithubAuthProvider()));

// ==========================================
// 6. SESSION & PROFILE VIEW
// ==========================================
function renderProfile(user) {
  const name = user.displayName || user.email?.split("@")[0] || "NOVA User";
  userName.textContent = name;
  userEmail.textContent = user.email || "No email provided";

  if (user.photoURL) {
    userAvatar.innerHTML = `<img src="${user.photoURL}" alt="${name}" />`;
  } else {
    userAvatar.textContent = name.charAt(0).toUpperCase();
  }

  const providerId = user.providerData[0]?.providerId || "password";
  const providerLabel =
    providerId === "google.com"
      ? "Signed in with Google"
      : providerId === "github.com"
      ? "Signed in with GitHub"
      : "Signed in with Email & Password";
  userProvider.textContent = providerLabel;

  authCard.classList.add("is-hidden");
  profileCard.classList.remove("is-hidden");
}

if (auth) {
  onAuthStateChanged(auth, (user) => {
    if (user) {
      renderProfile(user);
    } else {
      profileCard.classList.add("is-hidden");
      authCard.classList.remove("is-hidden");
    }
  });
}

signOutBtn.addEventListener("click", async () => {
  if (!auth) return;
  await signOut(auth);
  form.reset();
  setMode("signin");
});