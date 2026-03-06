import {
  auth,
  db,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
  doc,
  setDoc,
  serverTimestamp
} from "./firebase.js";
import { onAuthStateChanged } from "./firebase.js";

const loginForm = document.getElementById("loginForm");
const signupForm = document.getElementById("signupForm");
const authMessage = document.getElementById("authMessage");

function showMessage(message, isError = false) {
  if (!authMessage) return;
  authMessage.textContent = message;
  authMessage.classList.remove("hidden");
  authMessage.style.borderColor = isError
    ? "rgba(255,107,107,0.4)"
    : "rgba(120,166,255,0.3)";
}

function clearMessage() {
  if (!authMessage) return;
  authMessage.textContent = "";
  authMessage.classList.add("hidden");
}

onAuthStateChanged(auth, (user) => {
  if (user && window.location.pathname.includes("login.html")) {
    showMessage(`You're already logged in as ${user.email}. Redirecting...`);
    setTimeout(() => {
      window.location.href = "shop.html";
    }, 1000);
  }
});

loginForm?.addEventListener("submit", async (event) => {
  event.preventDefault();
  clearMessage();

  const email = document.getElementById("loginEmail").value.trim();
  const password = document.getElementById("loginPassword").value.trim();

  if (!email || !password) {
    showMessage("Please enter both email and password.", true);
    return;
  }

  try {
    await signInWithEmailAndPassword(auth, email, password);
    showMessage("Login successful. Redirecting to shop...");
    loginForm.reset();

    setTimeout(() => {
      window.location.href = "shop.html";
    }, 900);
  } catch (error) {
    showMessage(error.message, true);
  }
});

signupForm?.addEventListener("submit", async (event) => {
  event.preventDefault();
  clearMessage();

  const name = document.getElementById("signupName").value.trim();
  const email = document.getElementById("signupEmail").value.trim();
  const password = document.getElementById("signupPassword").value.trim();

  if (!name || !email || !password) {
    showMessage("Please fill in all sign up fields.", true);
    return;
  }

  if (password.length < 6) {
    showMessage("Password must be at least 6 characters long.", true);
    return;
  }

  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);

    await updateProfile(userCredential.user, { displayName: name });

    await setDoc(doc(db, "users", userCredential.user.uid), {
      name,
      email,
      createdAt: serverTimestamp()
    });

    showMessage("Account created successfully. Redirecting to shop...");
    signupForm.reset();

    setTimeout(() => {
      window.location.href = "shop.html";
    }, 900);
  } catch (error) {
    showMessage(error.message, true);
  }
});