import {
  auth,
  db,
  onAuthStateChanged,
  signOut,
  collection,
  getDocs
} from "./firebase.js";

const userDisplay = document.getElementById("userDisplay");
const logoutBtn = document.getElementById("logoutBtn");
const authLink = document.getElementById("authLink");
const cartCount = document.getElementById("cartCount");
const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");

if (menuToggle && navLinks) {
  menuToggle.addEventListener("click", () => {
    navLinks.classList.toggle("active");
  });
}

if (logoutBtn) {
  logoutBtn.addEventListener("click", async () => {
    try {
      await signOut(auth);
      window.location.href = "login.html";
    } catch (error) {
      alert(error.message);
    }
  });
}

async function updateCartCount(user) {
  if (!cartCount) return;

  if (!user) {
    cartCount.textContent = "0";
    return;
  }

  try {
    const snapshot = await getDocs(collection(db, "users", user.uid, "cart"));
    let totalQty = 0;

    snapshot.forEach((item) => {
      totalQty += Number(item.data().quantity || 0);
    });

    cartCount.textContent = totalQty;
  } catch (error) {
    console.error("Could not update cart count:", error);
    cartCount.textContent = "0";
  }
}

onAuthStateChanged(auth, async (user) => {
  if (userDisplay) {
    if (user) {
      userDisplay.textContent = user.displayName || user.email || "Account";
    } else {
      userDisplay.textContent = "Guest";
    }
  }

  if (authLink) {
    authLink.textContent = user ? "Profile" : "Login";
    authLink.href = user ? "login.html" : "login.html";
  }

  if (logoutBtn) {
    logoutBtn.classList.toggle("hidden", !user);
  }

  await updateCartCount(user);
});
