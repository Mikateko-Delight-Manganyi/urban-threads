import { db, collection, getDocs } from "./firebase.js";

const featuredProducts = document.getElementById("featuredProducts");
const featuredMessage = document.getElementById("featuredMessage");

function showMessage(message, isError = false) {
  if (!featuredMessage) return;
  featuredMessage.textContent = message;
  featuredMessage.classList.remove("hidden");
  featuredMessage.style.borderColor = isError
    ? "rgba(255,107,107,0.4)"
    : "rgba(120,166,255,0.3)";
}

function renderFeatured(items) {
  if (!featuredProducts) return;

  if (!items.length) {
    featuredProducts.innerHTML = `
      <div class="card">
        <h3>No featured products yet</h3>
        <p>Add products to Firestore to display them here.</p>
      </div>
    `;
    return;
  }

  featuredProducts.innerHTML = items.map((product) => `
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
      <a class="btn btn-outline" href="shop.html">Shop Item</a>
    </article>
  `).join("");
}

async function loadFeaturedProducts() {
  try {
    const snapshot = await getDocs(collection(db, "products"));
    const items = snapshot.docs.map((docItem) => ({
      id: docItem.id,
      ...docItem.data()
    }));

    const featured = items.slice(0, 4);
    showMessage(`Showing ${featured.length} featured product(s).`);
    renderFeatured(featured);
  } catch (error) {
    showMessage(`Could not load featured products: ${error.message}`, true);
  }
}

loadFeaturedProducts();