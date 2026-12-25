
const menu = [
    {id:1, name:"Nasi Kukus", price:7.00, image:"picture/nasikukus.jpeg", category:"food"},
    {id:2, name:"Nasi Kerabu", price:8.00, image:"picture/nasikerabu.jpeg", category:"food"},
    {id:3, name:"Chicken Chop", price:12.00, image:"picture/cc.jpeg", category:"food"},
    {id:4, name:"Meatball", price:8.00, image:"picture/meatball.jpeg", category:"food"},
    {id:5, name:"Keropok Lekor", price:5.00, image:"picture/lekor.jpeg", category:"food"},
    {id:6, name:"Mee Celup", price:7.00, image:"picture/meecelup.jpeg", category:"food"},

    {id:7, name:"Milo Ais", price:3.50, image:"picture/milo ais.jpg", category:"drinks"},
    {id:8, name:"Horlick Ais", price:3.50, image:"picture/horlick ais.jpg", category:"drinks"},
    {id:9, name:"Nescafe Ais", price:3.50, image:"picture/nescafe.jpg", category:"drinks"},
    {id:10, name:"Teh Ais", price:3.00, image:"picture/teh ais.jpg", category:"drinks"},
    {id:11, name:"Teh O Ais", price:2.00, image:"picture/teh o ais.jpg", category:"drinks"}
];

let cart = {};

function money(amount) {
    return "RM" + amount.toFixed(2);
}

function displayMenu() {
    const food = document.getElementById("foodMenu");
    const drinks = document.getElementById("drinksMenu");

    menu.forEach(item => {
        const card = `
            <div class="menu-card">
                <img src="${item.image}" alt="${item.name}">
                <div class="menu-info">
                    <h3>${item.name}</h3>
                    <div class="menu-bottom">
                        <span class="price">${money(item.price)}</span>
                        <button class="add-btn" onclick="addToCart(${item.id})">
                            + Add
                        </button>
                    </div>
                </div>
            </div>
        `;

        if (item.category === "food") {
            food.innerHTML += card;
        } else {
            drinks.innerHTML += card;
        }
    });
}

function addToCart(id) {
    cart[id] = (cart[id] || 0) + 1;
    updateCart();
    toggleCart(true);
}

function changeQuantity(id, amount) {
    cart[id] += amount;

    if (cart[id] <= 0) {
        delete cart[id];
    }

    updateCart();
}

function updateCart() {
    const cartItems = document.getElementById("cartItems");
    cartItems.innerHTML = "";

    let total = 0;
    let quantity = 0;

    Object.keys(cart).forEach(id => {
        const item = menu.find(product => product.id == id);
        const qty = cart[id];
        const subtotal = item.price * qty;

        total += subtotal;
        quantity += qty;

        cartItems.innerHTML += `
            <div class="cart-item">
                <div>
                    <h4>${item.name}</h4>
                    <small>${money(item.price)} each</small>

                    <div class="quantity-control">
                        <button onclick="changeQuantity(${id}, -1)">−</button>
                        <strong>${qty}</strong>
                        <button onclick="changeQuantity(${id}, 1)">+</button>
                        <button class="remove-btn" onclick="removeItem(${id})">
                            Remove
                        </button>
                    </div>
                </div>

                <strong>${money(subtotal)}</strong>
            </div>
        `;
    });

    if (quantity === 0) {
        cartItems.innerHTML = "<p>Your cart is empty.</p>";
    }

    document.getElementById("cartCount").textContent = quantity;
    document.getElementById("totalQuantity").textContent = quantity;
    document.getElementById("cartTotal").textContent = money(total);
}

function removeItem(id) {
    delete cart[id];
    updateCart();
}

function toggleCart(forceOpen = false) {
    const panel = document.getElementById("cartPanel");

    if (forceOpen) {
        panel.classList.add("active");
    } else {
        panel.classList.toggle("active");
    }
}

function openCheckout() {
    if (Object.keys(cart).length === 0) {
        alert("Your cart is empty!");
        return;
    }

    let total = 0;
    let quantity = 0;

    Object.keys(cart).forEach(id => {
        const item = menu.find(product => product.id == id);
        total += item.price * cart[id];
        quantity += cart[id];
    });

    document.getElementById("checkoutQuantity").textContent = quantity;
    document.getElementById("checkoutTotal").textContent = money(total);

    document.getElementById("cartPanel").classList.remove("active");
    document.getElementById("checkoutModal").classList.add("active");
}

function closeCheckout() {
    document.getElementById("checkoutModal").classList.remove("active");
}

document.getElementById("checkoutForm").addEventListener("submit", function(e) {
    e.preventDefault();

    const name = document.getElementById("customerName").value;
    const phone = document.getElementById("customerPhone").value;
    const address = document.getElementById("customerAddress").value;
    const payment = document.getElementById("paymentMethod").value;

    let total = 0;
    let quantity = 0;
    let orderList = [];

    Object.keys(cart).forEach(id => {
        const item = menu.find(product => product.id == id);
        const qty = cart[id];
        const subtotal = item.price * qty;

        total += subtotal;
        quantity += qty;

        orderList.push({
            name: item.name,
            quantity: qty,
            price: item.price,
            subtotal: subtotal
        });
    });

    const order = {
        orderNumber: "ORD" + Date.now(),
        name,
        phone,
        address,
        payment,
        items: orderList,
        totalQuantity: quantity,
        totalPrice: total,
        date: new Date().toISOString()
    };

    const orders = JSON.parse(localStorage.getItem("foodOrders") || "[]");
    orders.push(order);
    localStorage.setItem("foodOrders", JSON.stringify(orders));

    document.getElementById("orderDetails").innerHTML = `
        Order Number: <strong>${order.orderNumber}</strong><br>
        Customer: ${name}<br>
        Total Quantity: ${quantity}<br>
        Total Price: <strong>${money(total)}</strong><br>
        Payment: ${payment}
    `;

    closeCheckout();
    document.getElementById("successModal").classList.add("active");

    cart = {};
    updateCart();
    document.getElementById("checkoutForm").reset();
});

function finishOrder() {
    document.getElementById("successModal").classList.remove("active");
}

displayMenu();
updateCart();
