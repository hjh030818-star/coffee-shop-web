import { addOrder, clearCart, getCart, getCartTotal } from "./store.js";

const form = document.getElementById("checkout-form");
const checkoutItems = document.getElementById("checkout-items");

function formatPrice(price) {
  return `${Number(price || 0).toLocaleString()}원`;
}

function renderSummary() {
  const cart = getCart();

  if (cart.length === 0) {
    checkoutItems.innerHTML = `<p class="empty-message">주문할 상품이 없습니다.</p>`;
    form.querySelector("button").disabled = true;
    return;
  }

  checkoutItems.innerHTML = `
    <h2>주문 상품</h2>
    ${cart.map((item) => `
      <div class="summary-row">
        <span>${item.name} x ${item.quantity || 1}</span>
        <strong>${formatPrice(Number(item.price || 0) * Number(item.quantity || 1))}</strong>
      </div>
    `).join("")}
    <div class="summary-total">
      <span>총 금액</span>
      <strong>${formatPrice(getCartTotal(cart))}</strong>
    </div>
    <p class="notice">현재 MVP는 무통장입금/상담 후 결제 방식이며, 주문은 결제 전 상태로 저장됩니다.</p>
  `;
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const cart = getCart();

  if (cart.length === 0) {
    alert("장바구니가 비어 있습니다.");
    return;
  }

  const order = {
    customerName: document.getElementById("name").value.trim(),
    phone: document.getElementById("phone").value.trim(),
    address: document.getElementById("address").value.trim(),
    memo: document.getElementById("memo").value.trim(),
    items: cart,
    totalPrice: getCartTotal(cart)
  };

  if (!order.customerName || !order.phone || !order.address) {
    alert("이름, 연락처, 주소를 입력하세요.");
    return;
  }

  try {
    await addOrder(order);
    clearCart();
    alert("주문이 저장되었습니다.");
    location.href = "index.html";
  } catch (error) {
    console.error(error);
    alert("주문 저장에 실패했습니다. Firebase 설정 또는 네트워크를 확인하세요.");
  }
});

renderSummary();
