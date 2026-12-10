
let products = JSON.parse(localStorage.getItem("products")) || [
    {
        id: 1,
        name: "Classic White Shirt",
        price: 799,
        category: "Men",
        image: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=500",
        stock: 20
    },
    {
        id: 2,
        name: "Women's Summer Dress",
        price: 1299,
        category: "Women",
        image: "https://images.unsplash.com/photo-1539008835657-9e8e9680c956?w=500",
        stock: 15
    },
    {
        id: 3,
        name: "Casual T-Shirt",
        price: 599,
        category: "Men",
        image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500",
        stock: 30
    },
    {
        id: 4,
        name: "Fashion Handbag",
        price: 999,
        category: "Accessories",
        image: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=500",
        stock: 10
    }
];

let cart = [];
let orders = JSON.parse(localStorage.getItem("orders")) || [];
let category = "All";
let customer = localStorage.getItem("customer") || "";
let otpCode = "";

function saveProducts() {
    localStorage.setItem("products", JSON.stringify(products));
}

function renderProducts() {
    let list = document.getElementById("productList");
    let search = document.getElementById("search").value.toLowerCase();

    let filtered = products.filter(p =>
        (category === "All" || p.category === category) &&
        p.name.toLowerCase().includes(search)
    );

    list.innerHTML = "";

    filtered.forEach(p => {
        list.innerHTML += `
        <div class="product">
            <img src="${p.image}" alt="${p.name}">
            <h3>${p.name}</h3>
            <p>₹${p.price}</p>
            <p>Available: ${p.stock}</p>
            <button onclick="addToCart(${p.id})"
            ${p.stock <= 0 ? "disabled" : ""}>
            Add to Cart</button>
        </div>`;
    });
}

function setCategory(c) {
    category = c;
    renderProducts();
}

function addToCart(id) {
    let p = products.find(x => x.id === id);
    let item = cart.find(x => x.id === id);

    if (!p || p.stock <= (item ? item.quantity : 0)) {
        alert("Not enough stock!");
        return;
    }

    if (item) item.quantity++;
    else cart.push({...p, quantity: 1});

    updateCart();
    alert("Product added to cart!");
}

function updateCart() {
    document.getElementById("cartCount").innerText =
        cart.reduce((sum, item) => sum + item.quantity, 0);
}

function showCart() {
    let html = "";
    let total = 0;

    cart.forEach(item => {
        total += item.price * item.quantity;
        html += `
        <div class="admin-item">
            ${item.name} - ₹${item.price} × ${item.quantity}
            <button onclick="removeCart(${item.id})">Remove</button>
        </div>`;
    });

    document.getElementById("cartItems").innerHTML =
        html || "Your cart is empty";

    document.getElementById("total").innerText =
        "Total: ₹" + total;

    document.getElementById("cartModal").style.display = "flex";
}

function removeCart(id) {
    cart = cart.filter(x => x.id !== id);
    updateCart();
    showCart();
}

function showLogin() {
    document.getElementById("loginModal").style.display = "flex";
}

function sendOTP() {
    let mobile = document.getElementById("mobile").value;

    if (!/^[6-9]\d{9}$/.test(mobile)) {
        alert("Enter a valid Indian mobile number");
        return;
    }

    // DEMO ONLY: This is not a real SMS OTP.
    otpCode = "123456";

    document.getElementById("otpArea").style.display = "block";
    document.getElementById("loginMessage").innerText =
        "Demo OTP: 123456";
}

function verifyOTP() {
    let entered = document.getElementById("otp").value;

    if (entered === otpCode && otpCode !== "") {
        customer = document.getElementById("mobile").value;
        localStorage.setItem("customer", customer);

        document.getElementById("loginMessage").innerText =
            "Login successful!";

        otpCode = "";
        setTimeout(closeModals, 1000);
    } else {
        alert("Incorrect OTP");
    }
}

function placeOrder() {
    if (!customer) {
        alert("Please login first!");
        closeModals();
        showLogin();
        return;
    }

    if (cart.length === 0) {
        alert("Your cart is empty!");
        return;
    }

    for (let item of cart) {
        let product = products.find(p => p.id === item.id);
        if (!product || product.stock < item.quantity) {
            alert("Insufficient stock for " + item.name);
            return;
        }
    }

    let total = cart.reduce(
        (sum, item) => sum + item.price * item.quantity, 0
    );

    let order = {
        id: Date.now(),
        mobile: customer,
        items: [...cart],
        total: total,
        status: "Pending",
        date: new Date().toLocaleString()
    };

    orders.push(order);

    cart.forEach(item => {
        let product = products.find(p => p.id === item.id);
        product.stock -= item.quantity;
    });

    localStorage.setItem("orders", JSON.stringify(orders));
    saveProducts();

    cart = [];
    updateCart();
    closeModals();
    renderProducts();

    alert("Order placed successfully!");
}

function showAdmin() {
    document.getElementById("adminModal").style.display = "flex";
}

function adminLogin() {
    let user = document.getElementById("adminUser").value;
    let pass = document.getElementById("adminPass").value;

    // Demo credentials only. Never use client-side admin
    // passwords for a real production store.
    if (user === "admin" && pass === "admin123") {
        closeModals();
        document.getElementById("adminPanel").style.display = "block";
        renderAdmin();
        document.getElementById("adminPanel").scrollIntoView();
    } else {
        document.getElementById("adminMessage").innerText =
            "Invalid login details";
    }
}

function logoutAdmin() {
    document.getElementById("adminPanel").style.display = "none";
}

function addProduct() {
    let name = document.getElementById("pName").value.trim();
    let price = Number(document.getElementById("pPrice").value);
    let image = document.getElementById("pImage").value.trim();
    let cat = document.getElementById("pCategory").value;
    let stock = Number(document.getElementById("pStock").value);

    if (!name || !image || !Number.isFinite(price) ||
        price <= 0 || !Number.isInteger(stock) || stock < 0) {
        alert("Enter valid product details!");
        return;
    }

    products.push({
        id: Date.now(),
        name: name,
        price: price,
        image: image,
        category: cat,
        stock: stock
    });

    saveProducts();
    renderProducts();
    renderAdmin();

    document.getElementById("pName").value = "";
    document.getElementById("pPrice").value = "";
    document.getElementById("pImage").value = "";
    document.getElementById("pStock").value = "";

    alert("Product added successfully!");
}

function deleteProduct(id) {
    products = products.filter(p => p.id !== id);
    cart = cart.filter(p => p.id !== id);

    saveProducts();
    updateCart();
    renderProducts();
    renderAdmin();
}

function updateStatus(id, status) {
    let order = orders.find(o => o.id === id);
    if (!order) return;

    order.status = status;
    localStorage.setItem("orders", JSON.stringify(orders));
    renderAdmin();
}

function renderAdmin() {
    document.getElementById("productCount").innerText =
        products.length;

    document.getElementById("orderCount").innerText =
        orders.length;

    document.getElementById("salesCount").innerText =
        orders.reduce((sum, o) => sum + o.total, 0);

    document.getElementById("adminProducts").innerHTML =
        products.map(p => `
        <div class="admin-item">
            <span>${p.name} - ₹${p.price} | Stock: ${p.stock}</span>
            <button onclick="deleteProduct(${p.id})">Delete</button>
        </div>`).join("");

    document.getElementById("adminOrders").innerHTML =
        orders.map(o => `
        <div class="admin-item">
            <div>
                <b>Order #${o.id}</b><br>
                Mobile: ${o.mobile}<br>
                Items: ${o.items.map(i =>
                    i.name + " × " + i.quantity).join(", ")}<br>
                Total: ₹${o.total}<br>
                Date: ${o.date}<br>
                Status: ${o.status}
            </div>
            <select onchange="updateStatus(${o.id}, this.value)">
                <option ${o.status === "Pending" ? "selected" : ""}>Pending</option>
                <option ${o.status === "Accepted" ? "selected" : ""}>Accepted</option>
                <option ${o.status === "Shipped" ? "selected" : ""}>Shipped</option>
                <option ${o.status === "Delivered" ? "selected" : ""}>Delivered</option>
                <option ${o.status === "Cancelled" ? "selected" : ""}>Cancelled</option>
            </select>
        </div>`).join("") || "No orders yet";
}

function closeModals() {
    document.querySelectorAll(".modal").forEach(m => {
        m.style.display = "none";
    });
}

renderProducts();
updateCart();
