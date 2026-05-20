import { addToCart, getProduct } from "./store.js";

const productDetail = document.getElementById("product-detail");
const params = new URLSearchParams(location.search);
const productId = params.get("id");

function formatPrice(price) {
  return `${Number(price || 0).toLocaleString()}원`;
}

if (!productId) {
  productDetail.innerHTML = `<p class="empty-message">상품을 찾을 수 없습니다.</p>`;
} else {
  try {
    const product = await getProduct(productId);

    if (!product) {
      productDetail.innerHTML = `<p class="empty-message">상품을 찾을 수 없습니다.</p>`;
    } else {
      const salePrice = product.discountPrice || product.price;

      productDetail.innerHTML = `
        <section class="detail-layout">
          <img class="detail-image" src="${product.imageUrl || "assets/no-image.png"}" alt="${product.name}">
          <div class="detail-info">
            <p class="eyebrow">${product.category || "기타"} · ${product.status || "판매중"}</p>
            <h1>${product.name}</h1>
            <p class="detail-price">${formatPrice(salePrice)}</p>
            <p class="detail-description">${product.description || "상품 설명이 없습니다."}</p>
            <p class="stock">재고 ${product.stock || 0}개</p>
            <div class="button-row">
              <button id="add-cart" ${product.status === "품절" ? "disabled" : ""}>장바구니 담기</button>
              <a class="outline-button" href="cart.html">장바구니 보기</a>
            </div>
          </div>
        </section>
      `;

      document.getElementById("add-cart").addEventListener("click", () => {
        addToCart(product);
        alert("장바구니에 담았습니다.");
      });
    }
  } catch (error) {
    console.error(error);
    productDetail.innerHTML = `<p class="empty-message">상품을 불러오지 못했습니다.</p>`;
  }
}
