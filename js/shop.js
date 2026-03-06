import {
  auth,
  db,
  collection,
  getDocs,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  increment,
  serverTimestamp
} from "./firebase.js";

const productsContainer = document.getElementById("productsContainer");
const categoryFilter = document.getElementById("categoryFilter");
const shopMessage = document.getElementById("shopMessage");

let products = [];

function showMessage(message, isError = false) {
  if (!shopMessage) return;

  shopMessage.textContent = message;
  shopMessage.classList.remove("hidden");
  shopMessage.style.borderColor = isError
    ? "rgba(255,107,107,0.4)"
    : "rgba(120,166,255,0.3)";
}

function hideMessage() {
  if (!shopMessage) return;
  shopMessage.textContent = "";
  shopMessage.classList.add("hidden");
}

function renderProducts(items) {
  if (!productsContainer) return;

  if (!items.length) {
    productsContainer.innerHTML = `
      <div class="card">
        <h3>No products found</h3>
        <p>Try another category or add products to Firestore.</p>
      </div>
    `;
    return;
  }

  productsContainer.innerHTML = items.map((product) => `
    <article class="card product-card">
      <img
        class="product-image"
        src="${product.imageURL || ""}"
        alt="${product.name || "Product image"}"
        onerror="this.src='https://via.placeholder.com/400x300?text=No+Image';"
      />
      <div class="product-meta">
        <div>
          <h3>${product.name || "Untitled Product"}</h3>
          <p class="eyebrow">${product.category || "Uncategorized"}</p>
        </div>
        <span class="price">$${Number(product.price || 0).toFixed(2)}</span>
      </div>
      <p class="description">${product.description || "No description available."}</p>
      <button class="btn add-to-cart-btn" data-id="${product.id}">
        Add to Cart
      </button>
    </article>
  `).join("");

  document.querySelectorAll(".add-to-cart-btn").forEach((button) => {
    button.addEventListener("click", () => addToCart(button.dataset.id));
  });
}

function applyFilter() {
  const value = categoryFilter?.value || "All";
  const filtered =
    value === "All"
      ? products
      : products.filter((item) => item.category === value);

  renderProducts(filtered);
}

async function loadProducts() {
  try {
    hideMessage();

    const snapshot = await getDocs(collection(db, "products"));

    products = snapshot.docs.map((docItem) => ({
      id: docItem.id,
      ...docItem.data()
    }));

    console.log("Loaded products:", products);
    showMessage(`Loaded ${products.length} product(s).`);
    applyFilter();
  } catch (error) {
    console.error("FIRESTORE ERROR:", error);
    showMessage(`Could not load products: ${error.message}`, true);
  }
}

async function addToCart(productId) {
  const user = auth.currentUser;

  if (!user) {
    showMessage("Please log in to add items to your cart.", true);
    setTimeout(() => {
      window.location.href = "login.html";
    }, 900);
    return;
  }

  const product = products.find((item) => item.id === productId);
  if (!product) return;

  try {
    const cartDocRef = doc(db, "users", user.uid, "cart", productId);
    const existing = await getDoc(cartDocRef);

    if (existing.exists()) {
      await updateDoc(cartDocRef, {
        quantity: increment(1),
        updatedAt: serverTimestamp()
      });
    } else {
      await setDoc(cartDocRef, {
        productId,
        name: product.name,
        price: product.price,
        imageURL: product.imageURL,
        quantity: 1,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
    }

    showMessage(`${product.name} added to cart.`);
  } catch (error) {
    console.error("Add to cart error:", error);
    showMessage(error.message, true);
  }
}

const params = new URLSearchParams(window.location.search);
const selectedCategory = params.get("category");

if (selectedCategory && categoryFilter) {
  categoryFilter.value = selectedCategory;
}

categoryFilter?.addEventListener("change", applyFilter);
loadProducts();
