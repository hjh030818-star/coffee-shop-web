import { addToCart, getProducts } from "./store.js";

const productList = document.getElementById("product-list");

function formatPrice(price) {
  return `${Number(price || 0).toLocaleString()}원`;
}

function renderProducts(products) {
  productList.innerHTML = "";

  const visibleProducts = products.filter((product) => product.status !== "숨김");

  if (visibleProducts.length === 0) {
    productList.innerHTML = `<p class="empty-message">등록된 상품이 없습니다.</p>`;
    return;
  }

  visibleProducts.forEach((product) => {
    const card = document.createElement("article");
    const salePrice = product.discountPrice || product.price;

    card.className = "card";
    card.innerHTML = `
      <a class="product-image-link" href="product.html?id=${encodeURIComponent(product.id)}">
        <img src="${product.imageUrl || "assets/no-image.png"}" alt="${product.name}">
      </a>
      <div class="card-body">
        <p class="meta">${product.category || "기타"} · ${product.status || "판매중"}</p>
        <h3>${product.name}</h3>
        <p class="description">${product.description || ""}</p>
        <p class="price">${formatPrice(salePrice)}</p>
        <div class="button-row">
          <a class="outline-button" href="product.html?id=${encodeURIComponent(product.id)}">상세 보기</a>
          <button data-id="${product.id}" ${product.status === "품절" ? "disabled" : ""}>장바구니</button>
        </div>
      </div>
    `;

    card.querySelector("button").addEventListener("click", () => {
      addToCart(product);
      alert("장바구니에 담았습니다.");
    });

    productList.appendChild(card);
  });
}

try {
  renderProducts(await getProducts());
} catch (error) {
  console.error(error);
  productList.innerHTML = `<p class="empty-message">상품을 불러오지 못했습니다. Firebase 설정을 확인하세요.</p>`;
}
