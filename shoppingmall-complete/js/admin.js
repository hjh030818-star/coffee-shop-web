import {
  addProduct,
  deleteProduct,
  getOrders,
  getProducts,
  isFirebaseEnabled,
  migrateLocalDataToFirestore,
  updateOrderStatus,
  updateProduct
} from "./store.js";

const productForm = document.getElementById("product-form");
const productList = document.getElementById("product-list");
const orderList = document.getElementById("order-list");
const firebaseStatus = document.getElementById("firebase-status");
const syncFirebaseButton = document.getElementById("sync-firebase");

function formatPrice(price) {
  return `${Number(price || 0).toLocaleString()}원`;
}

function getProductFromForm() {
  return {
    name: document.getElementById("name").value.trim(),
    price: Number(document.getElementById("price").value),
    discountPrice: Number(document.getElementById("discountPrice").value || 0),
    category: document.getElementById("category").value.trim() || "기타",
    stock: Number(document.getElementById("stock").value || 0),
    imageUrl: document.getElementById("imageUrl").value.trim() || "assets/no-image.png",
    description: document.getElementById("description").value.trim(),
    status: document.getElementById("status").value
  };
}

function renderFirebaseStatus() {
  if (isFirebaseEnabled()) {
    firebaseStatus.textContent = "Firebase 설정이 입력되어 있습니다. 상품/주문 저장은 Firestore로 처리됩니다.";
    syncFirebaseButton.disabled = false;
    return;
  }

  firebaseStatus.textContent = "js/firebase-config.js에 Firebase 설정값을 입력하면 Firestore 저장을 사용할 수 있습니다.";
  syncFirebaseButton.disabled = true;
}

function fillProductForm(product) {
  document.getElementById("editing-id").value = product.id;
  document.getElementById("name").value = product.name;
  document.getElementById("price").value = product.price;
  document.getElementById("discountPrice").value = product.discountPrice || 0;
  document.getElementById("category").value = product.category || "";
  document.getElementById("stock").value = product.stock || 0;
  document.getElementById("imageUrl").value = product.imageUrl || "";
  document.getElementById("description").value = product.description || "";
  document.getElementById("status").value = product.status || "판매중";
}

async function renderProducts() {
  const products = await getProducts();

  productList.innerHTML = "";

  if (products.length === 0) {
    productList.innerHTML = `<p class="empty-message">등록된 상품이 없습니다.</p>`;
    return;
  }

  products.forEach((product) => {
    const div = document.createElement("div");

    div.className = "cart-item";
    div.innerHTML = `
      <img class="cart-thumb" src="${product.imageUrl || "assets/no-image.png"}" alt="${product.name}">
      <div class="cart-info">
        <h3>${product.name}</h3>
        <p>${product.category || "기타"} · ${product.status || "판매중"} · 재고 ${product.stock || 0}</p>
        <p>${formatPrice(product.discountPrice || product.price)}</p>
      </div>
      <div class="cart-actions">
        <button class="small-button" data-action="edit" data-id="${product.id}" type="button">수정</button>
        <button class="small-button danger" data-action="delete" data-id="${product.id}" type="button">삭제</button>
      </div>
    `;

    div.dataset.product = JSON.stringify(product);
    productList.appendChild(div);
  });
}

async function renderOrders() {
  const orders = await getOrders();

  orderList.innerHTML = "";

  if (orders.length === 0) {
    orderList.innerHTML = `<p class="empty-message">주문이 없습니다.</p>`;
    return;
  }

  orders.forEach((order) => {
    const div = document.createElement("div");
    const date = new Date(order.createdAt).toLocaleString("ko-KR");
    const items = (order.items || []).map((item) => `${item.name} x ${item.quantity || 1}`).join(", ");

    div.className = "order-card";
    div.innerHTML = `
      <div>
        <h3>${order.customerName || order.name}</h3>
        <p>${order.phone}</p>
        <p>${order.address}</p>
        <p>${items}</p>
        <p>${date}</p>
      </div>
      <div class="order-side">
        <strong>${formatPrice(order.totalPrice)}</strong>
        <span>${order.paymentStatus || "결제전"}</span>
        <select data-id="${order.id}">
          ${["주문접수", "상품준비", "배송중", "배송완료", "취소"].map((status) => `
            <option value="${status}" ${status === order.orderStatus ? "selected" : ""}>${status}</option>
          `).join("")}
        </select>
      </div>
    `;

    orderList.appendChild(div);
  });
}

productForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const editingId = document.getElementById("editing-id").value;
  const product = getProductFromForm();

  if (!product.name || product.price <= 0) {
    alert("상품명과 1원 이상의 가격을 입력하세요.");
    return;
  }

  try {
    if (editingId) {
      await updateProduct(editingId, product);
    } else {
      await addProduct(product);
    }

    productForm.reset();
    document.getElementById("editing-id").value = "";
    await renderProducts();
    alert("상품이 저장되었습니다.");
  } catch (error) {
    console.error(error);
    alert("상품 저장에 실패했습니다. Firebase 설정 또는 네트워크를 확인하세요.");
  }
});

productList.addEventListener("click", async (event) => {
  const button = event.target.closest("button");

  if (!button) {
    return;
  }

  const productId = button.dataset.id;
  const productNode = button.closest(".cart-item");
  const product = JSON.parse(productNode.dataset.product);

  if (button.dataset.action === "edit") {
    fillProductForm(product);
    window.scrollTo({ top: 0, behavior: "smooth" });
    return;
  }

  if (!confirm("상품을 삭제할까요?")) {
    return;
  }

  await deleteProduct(productId);
  await renderProducts();
});

orderList.addEventListener("change", async (event) => {
  const select = event.target.closest("select");

  if (!select) {
    return;
  }

  await updateOrderStatus(select.dataset.id, select.value);
  await renderOrders();
});

syncFirebaseButton.addEventListener("click", async () => {
  try {
    syncFirebaseButton.disabled = true;
    syncFirebaseButton.textContent = "Firebase에 저장 중...";
    const result = await migrateLocalDataToFirestore();
    alert(`Firebase 저장 완료: products ${result.products}개, orders ${result.orders}개`);
  } catch (error) {
    console.error(error);
    alert("Firebase 저장에 실패했습니다. js/firebase-config.js 설정과 Firestore 권한을 확인하세요.");
  } finally {
    syncFirebaseButton.textContent = "현재 데이터를 Firebase에 저장";
    renderFirebaseStatus();
  }
});

try {
  renderFirebaseStatus();
  await renderProducts();
  await renderOrders();
} catch (error) {
  console.error(error);
  orderList.innerHTML = `<p class="empty-message">데이터를 불러오지 못했습니다. Firebase 설정을 확인하세요.</p>`;
}
