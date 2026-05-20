import { getCart, getCartTotal, saveCart } from "./store.js";

const cartItems = document.getElementById("cart-items");
const totalPrice = document.getElementById("total-price");

let cart = getCart();

function formatPrice(price) {
  return `${Number(price || 0).toLocaleString()}원`;
}

function renderCart() {
  cartItems.innerHTML = "";

  if (cart.length === 0) {
    cartItems.innerHTML = `<p class="empty-message">장바구니가 비어 있습니다.</p>`;
    totalPrice.textContent = "총 금액: 0원";
    return;
  }

  cart.forEach((item, index) => {
    const quantity = Number(item.quantity || 1);
    const div = document.createElement("div");

    div.className = "cart-item";
    div.innerHTML = `
      <img class="cart-thumb" src="${item.imageUrl || "assets/no-image.png"}" alt="${item.name}">
      <div class="cart-info">
        <h3>${item.name}</h3>
        <p>${formatPrice(item.price)} x ${quantity}</p>
      </div>
      <div class="cart-actions">
        <button class="small-button" data-action="decrease" data-index="${index}">-</button>
        <span class="quantity">${quantity}</span>
        <button class="small-button" data-action="increase" data-index="${index}">+</button>
        <button class="small-button danger" data-action="remove" data-index="${index}">삭제</button>
      </div>
    `;

    cartItems.appendChild(div);
  });

  totalPrice.textContent = `총 금액: ${formatPrice(getCartTotal(cart))}`;
}

cartItems.addEventListener("click", (event) => {
  const button = event.target.closest("button");

  if (!button) {
    return;
  }

  const index = Number(button.dataset.index);
  const action = button.dataset.action;

  if (action === "increase") {
    cart[index].quantity = Number(cart[index].quantity || 1) + 1;
  }

  if (action === "decrease") {
    cart[index].quantity = Number(cart[index].quantity || 1) - 1;

    if (cart[index].quantity <= 0) {
      cart.splice(index, 1);
    }
  }

  if (action === "remove") {
    cart.splice(index, 1);
  }

  saveCart(cart);
  renderCart();
});

renderCart();
