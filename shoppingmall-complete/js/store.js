import { firebaseConfig, hasFirebaseConfig } from "./firebase-config.js";

export const defaultProducts = [
  {
    id: "coffee1",
    name: "Morning Blend",
    price: 12000,
    discountPrice: 0,
    category: "Coffee",
    description: "Clean and balanced beans for everyday hand drip and americano.",
    imageUrl: "image/coffee1.jpg",
    stock: 30,
    status: "판매중",
    createdAt: "2026-05-14T00:00:00.000Z"
  },
  {
    id: "coffee2",
    name: "Velvet Roast",
    price: 15000,
    discountPrice: 0,
    category: "Coffee",
    description: "A smooth medium roast with a round body and soft finish.",
    imageUrl: "image/coffee2.jpg",
    stock: 24,
    status: "판매중",
    createdAt: "2026-05-14T00:00:00.000Z"
  },
  {
    id: "coffee3",
    name: "Dark House",
    price: 18000,
    discountPrice: 0,
    category: "Coffee",
    description: "A darker roast for milk drinks and rich morning coffee.",
    imageUrl: "image/coffee3.jpg",
    stock: 18,
    status: "판매중",
    createdAt: "2026-05-14T00:00:00.000Z"
  }
];

let firestoreCache;

function normalizeProduct(product) {
  return {
    id: product.id,
    name: product.name || product.title || "",
    price: Number(product.price || 0),
    discountPrice: Number(product.discountPrice || 0),
    category: product.category || "기타",
    description: product.description || "",
    imageUrl: product.imageUrl || product.image || "assets/no-image.png",
    stock: Number(product.stock || 0),
    status: product.status || "판매중",
    createdAt: product.createdAt || new Date().toISOString()
  };
}

function ensureLocalProducts() {
  const saved = JSON.parse(localStorage.getItem("products") || "null");

  if (Array.isArray(saved)) {
    const products = saved.map(normalizeProduct);
    localStorage.setItem("products", JSON.stringify(products));
    return products;
  }

  localStorage.setItem("products", JSON.stringify(defaultProducts));
  return defaultProducts;
}

async function getFirestoreTools() {
  if (!hasFirebaseConfig()) {
    return null;
  }

  if (!firestoreCache) {
    const [{ initializeApp }, firestore] = await Promise.all([
      import("https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js"),
      import("https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js")
    ]);

    const app = initializeApp(firebaseConfig);
    firestoreCache = {
      ...firestore,
      db: firestore.getFirestore(app)
    };
  }

  return firestoreCache;
}

export async function getProducts() {
  const tools = await getFirestoreTools();

  if (!tools) {
    return ensureLocalProducts();
  }

  const snapshot = await tools.getDocs(tools.collection(tools.db, "products"));
  const products = snapshot.docs.map((doc) => normalizeProduct({ id: doc.id, ...doc.data() }));

  return products.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

export async function getProduct(productId) {
  const products = await getProducts();
  return products.find((product) => product.id === productId);
}

export async function addProduct(product) {
  const normalized = normalizeProduct({
    ...product,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString()
  });
  const tools = await getFirestoreTools();

  if (!tools) {
    const products = ensureLocalProducts();
    products.unshift(normalized);
    localStorage.setItem("products", JSON.stringify(products));
    return normalized;
  }

  await tools.setDoc(tools.doc(tools.db, "products", normalized.id), normalized);
  return normalized;
}

export async function updateProduct(productId, updates) {
  const normalizedUpdates = normalizeProduct({ id: productId, ...updates });
  const tools = await getFirestoreTools();

  if (!tools) {
    const products = ensureLocalProducts().map((product) => {
      if (product.id !== productId) {
        return product;
      }

      return normalizeProduct({ ...product, ...normalizedUpdates, id: productId });
    });

    localStorage.setItem("products", JSON.stringify(products));
    return;
  }

  await tools.updateDoc(tools.doc(tools.db, "products", productId), normalizedUpdates);
}

export async function deleteProduct(productId) {
  const tools = await getFirestoreTools();

  if (!tools) {
    const products = ensureLocalProducts().filter((product) => product.id !== productId);
    localStorage.setItem("products", JSON.stringify(products));
    return;
  }

  await tools.deleteDoc(tools.doc(tools.db, "products", productId));
}

export function getCart() {
  const cart = JSON.parse(localStorage.getItem("cart") || "[]");

  return cart.map((item) => ({
    id: item.id,
    name: item.name || item.title || "",
    price: Number(item.price || 0),
    imageUrl: item.imageUrl || item.image || "assets/no-image.png",
    quantity: Number(item.quantity || 1)
  }));
}

export function saveCart(cart) {
  localStorage.setItem("cart", JSON.stringify(cart));
}

export function clearCart() {
  localStorage.removeItem("cart");
}

export function isFirebaseEnabled() {
  return hasFirebaseConfig();
}

export function addToCart(product, quantity = 1) {
  const cart = getCart();
  const cartItem = cart.find((item) => item.id === product.id);
  const item = normalizeProduct(product);

  if (cartItem) {
    cartItem.quantity += quantity;
  } else {
    cart.push({
      id: item.id,
      name: item.name,
      price: item.discountPrice || item.price,
      imageUrl: item.imageUrl,
      quantity
    });
  }

  saveCart(cart);
}

export function getCartTotal(cart = getCart()) {
  return cart.reduce((total, item) => total + Number(item.price || 0) * Number(item.quantity || 1), 0);
}

export async function getOrders() {
  const tools = await getFirestoreTools();

  if (!tools) {
    return JSON.parse(localStorage.getItem("orders") || "[]");
  }

  const snapshot = await tools.getDocs(tools.collection(tools.db, "orders"));
  const orders = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));

  return orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

export async function addOrder(order) {
  const normalized = {
    id: crypto.randomUUID(),
    customerName: order.customerName,
    phone: order.phone,
    address: order.address,
    memo: order.memo || "",
    items: order.items,
    totalPrice: Number(order.totalPrice || 0),
    paymentStatus: "결제전",
    orderStatus: "주문접수",
    createdAt: new Date().toISOString()
  };
  const tools = await getFirestoreTools();

  if (!tools) {
    const orders = JSON.parse(localStorage.getItem("orders") || "[]");
    orders.unshift(normalized);
    localStorage.setItem("orders", JSON.stringify(orders));
    return normalized;
  }

  await tools.setDoc(tools.doc(tools.db, "orders", normalized.id), normalized);
  return normalized;
}

export async function updateOrderStatus(orderId, orderStatus) {
  const tools = await getFirestoreTools();

  if (!tools) {
    const orders = JSON.parse(localStorage.getItem("orders") || "[]").map((order) => {
      if (order.id !== orderId) {
        return order;
      }

      return { ...order, orderStatus };
    });
    localStorage.setItem("orders", JSON.stringify(orders));
    return;
  }

  await tools.updateDoc(tools.doc(tools.db, "orders", orderId), { orderStatus });
}

export async function migrateLocalDataToFirestore() {
  const tools = await getFirestoreTools();

  if (!tools) {
    throw new Error("Firebase config is missing. Update js/firebase-config.js first.");
  }

  const localProducts = JSON.parse(localStorage.getItem("products") || "null");
  const products = Array.isArray(localProducts) && localProducts.length > 0
    ? localProducts.map(normalizeProduct)
    : defaultProducts;
  const orders = JSON.parse(localStorage.getItem("orders") || "[]");

  await Promise.all([
    ...products.map((product) => {
      const normalized = normalizeProduct(product);
      return tools.setDoc(tools.doc(tools.db, "products", normalized.id), normalized);
    }),
    ...orders.map((order) => {
      const orderId = order.id || crypto.randomUUID();
      return tools.setDoc(tools.doc(tools.db, "orders", orderId), {
        ...order,
        id: orderId,
        customerName: order.customerName || order.name || "",
        items: order.items || [],
        totalPrice: Number(order.totalPrice || 0),
        paymentStatus: order.paymentStatus || "payment_pending",
        orderStatus: order.orderStatus || "order_received",
        createdAt: order.createdAt || new Date().toISOString()
      });
    })
  ]);

  return {
    products: products.length,
    orders: orders.length
  };
}
