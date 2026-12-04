document.addEventListener("DOMContentLoaded", () => {
  const featured = document.getElementById("featured-grid");
  featured.innerHTML = PRODUCTS.filter(p => p.featured).slice(0, 4).map(productCard).join("");

  const cats = document.getElementById("category-grid");
  cats.innerHTML = CATEGORIES.map(cat => {
    const sample = PRODUCTS.find(p => p.category === cat);
    const count = PRODUCTS.filter(p => p.category === cat).length;
    return `
      <a class="category" href="shop.html?category=${encodeURIComponent(cat)}" style="--h:${sample.hue}">
        <div class="category-media">${productMedia(sample)}</div>
        <div class="category-overlay">
          <span class="category-name">${cat}</span>
          <span class="category-count">${count} items</span>
        </div>
      </a>`;
  }).join("");
});