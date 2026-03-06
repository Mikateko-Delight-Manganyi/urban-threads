import {
  auth,
  db,
  collection,
  getDocs,
  doc,
  deleteDoc
} from "./firebase.js";
import { onAuthStateChanged } from "./firebase.js";

const cartItems = document.getElementById("cartItems");
const totalItems = document.getElementById("totalItems");
const totalPrice = document.getElementById("totalPrice");
const cartMessage = document.getElementById("cartMessage");
const checkoutBtn = document.getElementById("checkoutBtn");

let currentCart = [];

function showMessage(message, isError = false) {
  if (!cartMessage) return;
  cartMessage.textContent = message;
  cartMessage.classList.remove("hidden");
  cartMessage.style.borderColor = isError
    ? "rgba(255,107,107,0.4)"
    : "rgba(120,166,255,0.3)";
}

function renderCart(items) {
  if (!cartItems) return;

  if (!items.length) {
    cartItems.innerHTML = `
      <div class="empty-state">
        <h3>Your cart is empty</h3>
        <p>Add items from the shop to see them here.</p>
      </div>
    `;
    totalItems.textContent = "0";
    totalPrice.textContent = "$0.00";
    return;
  }

  cartItems.innerHTML = items.map((item) => `
    <article class="cart-item">
      <img
        class="cart-item-image"
        src="${item.imageURL || ""}"
        alt="${item.name || "Cart item"}"
        onerror="this.src='https://via.placeholder.com/120x120?text=No+Image';"
      />
      <div class="cart-item-info">
        <h3>${item.name}</h3>
        <p>Quantity: ${item.quantity}</p>
        <p>Price: $${Number(item.price).toFixed(2)}</p>
        <p class="cart-line-total">Subtotal: $${(Number(item.price) * Number(item.quantity)).toFixed(2)}</p>
      </div>
      <button class="btn btn-outline remove-btn" data-id="${item.id}">
        Remove
      </button>
    </article>
  `).join("");

  const itemCount = items.reduce((sum, item) => sum + Number(item.quantity), 0);
  const priceTotal = items.reduce((sum, item) => sum + Number(item.price) * Number(item.quantity), 0);

  totalItems.textContent = itemCount;
  totalPrice.textContent = `$${priceTotal.toFixed(2)}`;

  document.querySelectorAll(".remove-btn").forEach((button) => {
    button.addEventListener("click", () => removeFromCart(button.dataset.id));
  });
}

async function loadCart(user) {
  try {
    const snapshot = await getDocs(collection(db, "users", user.uid, "cart"));

    currentCart = snapshot.docs.map((docItem) => ({
      id: docItem.id,
      ...docItem.data()
    }));

    renderCart(currentCart);
  } catch (error) {
    showMessage(`Could not load cart: ${error.message}`, true);
  }
}

async function removeFromCart(productId) {
  const user = auth.currentUser;
  if (!user) return;

  try {
    await deleteDoc(doc(db, "users", user.uid, "cart", productId));
    showMessage("Item removed from cart.");
    await loadCart(user);
  } catch (error) {
    showMessage(`Could not remove item: ${error.message}`, true);
  }
}

checkoutBtn?.addEventListener("click", () => {
  if (!currentCart.length) {
    showMessage("Your cart is empty.", true);
    return;
  }

  showMessage("Checkout complete! Thank you for shopping with Urban Threads.");
});

onAuthStateChanged(auth, (user) => {
  if (!user) {
    showMessage("Please log in to view your cart.", true);
    cartItems.innerHTML = `
      <div class="empty-state">
        <h3>Login required</h3>
        <p>You need to log in before viewing your shopping cart.</p>
      </div>
    `;
    totalItems.textContent = "0";
    totalPrice.textContent = "$0.00";
    return;
  }

  loadCart(user);
});
