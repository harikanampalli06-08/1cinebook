
const fmt = n =>
    "₹" + Number(n || 0).toLocaleString("en-IN");

const getSeats = () =>
    JSON.parse(localStorage.getItem("selectedSeats") || "[]");

const getFood = () =>
    JSON.parse(localStorage.getItem("foodOrder") || "{}");

const price = () =>
    Number(localStorage.getItem("ticketPrice") || 150);

const ticketTotal = () =>
    getSeats().length * price();

const foodItems = [
    { id: "popcorn", name: "Classic Popcorn", icon: "🍿", price: 120 },
    { id: "nachos", name: "Nachos", icon: "🧀", price: 150 },
    { id: "cola", name: "Cola", icon: "🥤", price: 80 },
    { id: "combo", name: "Snack Combo", icon: "🍟", price: 220 },
    { id: "chocolate", name: "Chocolate", icon: "🍫", price: 90 },
    { id: "water", name: "Water Bottle", icon: "💧", price: 40 }
];

const foodTotal = () =>
    foodItems.reduce(
        (sum, item) =>
            sum + item.price * (getFood()[item.id] || 0),
        0
    );

// HOMEPAGE MOVIE BUTTONS

document.querySelectorAll(".book").forEach(button => {
    button.onclick = () => {
        localStorage.setItem("movieName", button.dataset.movie);
        localStorage.setItem("ticketPrice", button.dataset.price);

        localStorage.setItem(
            "movieChoice",
            `${button.dataset.movie}|${button.dataset.price}|${button.dataset.emoji}`
        );

        localStorage.setItem("selectedSeats", "[]");

        location.href = "index.html";
    };
});

// SEAT PAGE

function seatPage() {

    const grid = document.getElementById("seatGrid");

    if (!grid) return;

    const movie = document.getElementById("movie");

    function renderMovie() {

        const [name, p, emoji] = movie.value.split("|");

        document.getElementById("movieTitle").textContent = name;

        document.getElementById("poster").textContent = emoji;

        document.getElementById("ticketPrice").textContent = fmt(p);

        localStorage.setItem("movieName", name);

        localStorage.setItem("ticketPrice", p);

        localStorage.setItem("movieChoice", movie.value);

        renderSeats();
    }

    const saved = localStorage.getItem("movieChoice");

    if (saved &&
        Array.from(movie.options).some(o => o.value === saved)) {
        movie.value = saved;
    }

    movie.addEventListener("change", renderMovie);

    // These seats are unavailable

    const booked = new Set([
        "A3", "A7", "B2", "B6", "C2", "D5", "E7"
    ]);

    function renderSeats() {

        const chosen = getSeats();

        grid.innerHTML = "";

        ["A", "B", "C", "D", "E"].forEach(row => {

            for (let n = 1; n <= 8; n++) {

                let code = row + n;

                let button = document.createElement("button");

                button.textContent = code;

                button.className = "seat-btn";

                if (booked.has(code)) {

                    button.classList.add("booked");

                    button.disabled = true;

                } else if (chosen.includes(code)) {

                    button.classList.add("selected");

                }

                button.addEventListener("click", () => {

                    let arr = getSeats();

                    arr = arr.includes(code)
                        ? arr.filter(x => x !== code)
                        : [...arr, code];

                    localStorage.setItem(
                        "selectedSeats",
                        JSON.stringify(arr)
                    );

                    renderSeats();

                });

                grid.appendChild(button);

            }

        });

        document.getElementById("selectedSeats").textContent =
            chosen.length ? chosen.join(", ") : "None";

        document.getElementById("seatCount").textContent =
            chosen.length;

        document.getElementById("ticketPrice").textContent =
            fmt(price());

        document.getElementById("ticketTotal").textContent =
            fmt(ticketTotal());

    }

    document.getElementById("clearBtn").onclick = () => {

        localStorage.setItem("selectedSeats", "[]");

        renderSeats();

    };

    document.getElementById("continueBtn").onclick = () => {

        if (!getSeats().length) {

            alert("Please select at least one seat.");

            return;

        }

        location.href = "food.html";

    };

    renderMovie();

}

// FOOD PAGE

function foodPage() {

    let grid = document.getElementById("foodGrid");

    if (!grid) return;

    function render() {

        let order = getFood();

        grid.innerHTML = foodItems.map(item => `
            <article class="food-card">

                <div class="food-icon">${item.icon}</div>

                <h3>${item.name}</h3>

                <p>${fmt(item.price)}</p>

                <div class="qty">
                    Quantity:
                    <strong>${order[item.id] || 0}</strong>
                </div>

                <button data-add="${item.id}">
                    Add +
                </button>

                <button class="secondary" data-sub="${item.id}">
                    −
                </button>

            </article>
        `).join("");

        grid.querySelectorAll("[data-add]").forEach(button => {

            button.onclick = () => {

                let order = getFood();

                order[button.dataset.add] =
                    (order[button.dataset.add] || 0) + 1;

                localStorage.setItem(
                    "foodOrder",
                    JSON.stringify(order)
                );

                render();

            };

        });

        grid.querySelectorAll("[data-sub]").forEach(button => {

            button.onclick = () => {

                let order = getFood();

                order[button.dataset.sub] = Math.max(
                    0,
                    (order[button.dataset.sub] || 0) - 1
                );

                localStorage.setItem(
                    "foodOrder",
                    JSON.stringify(order)
                );

                render();

            };

        });

        let lines = foodItems
            .filter(item => order[item.id])
            .map(item =>
                `${item.icon} ${item.name} × ${order[item.id]} — ${fmt(item.price * order[item.id])}`
            );

        document.getElementById("foodSummary").innerHTML =
            lines.length
                ? lines.map(x => `<p>${x}</p>`).join("")
                : "No items selected";

        document.getElementById("foodTotal").textContent =
            fmt(foodTotal());

    }

    render();

    document.getElementById("toPayment").onclick = () => {

        if (!getSeats().length) {

            alert("Select seats first.");

            location.href = "index.html";

            return;

        }

        location.href = "payment.html";

    };

}

// PAYMENT PAGE

function paymentPage() {

    let box = document.getElementById("paymentDetails");

    if (!box) return;

    if (!getSeats().length) {

        box.textContent =
            "No seats selected. Go back to the seat page.";

        document.getElementById("payBtn").disabled = true;

        return;

    }

    box.innerHTML = `
        <p>
            Movie:
            <strong>${localStorage.getItem("movieName") || "Movie"}</strong>
        </p>

        <p>
            Seats:
            <strong>${getSeats().join(", ")}</strong>
        </p>

        <p>
            Seat count:
            <strong>${getSeats().length}</strong>
        </p>
    `;

    document.getElementById("ticketAmount").textContent =
        fmt(ticketTotal());

    document.getElementById("foodAmount").textContent =
        fmt(foodTotal());

    document.getElementById("grandTotal").textContent =
        fmt(ticketTotal() + foodTotal());

    document.getElementById("payBtn").onclick = () => {

        let r = {

            bookingId:
                "CB" + Date.now().toString().slice(-8),

            transactionId:
                "TX" + Math.random().toString(36)
                .slice(2, 10).toUpperCase(),

            movie:
                localStorage.getItem("movieName") || "Movie",

            seats:
                getSeats(),

            food:
                foodItems
                .filter(item => getFood()[item.id])
                .map(item => ({
                    name: item.name,
                    quantity: getFood()[item.id],
                    amount: item.price * getFood()[item.id]
                })),

            ticketAmount:
                ticketTotal(),

            foodAmount:
                foodTotal(),

            total:
                ticketTotal() + foodTotal(),

            method:
                document.querySelector(
                    'input[name="pay"]:checked'
                ).value,

            status:
                "Demo booking confirmed",

            date:
                new Date().toLocaleString()

        };

        localStorage.setItem(
            "receipt",
            JSON.stringify(r)
        );

        location.href = "receipt.html";

    };

}

// RECEIPT PAGE

function receiptPage() {

    let el = document.getElementById("receiptDetails");

    if (!el) return;

    let r = JSON.parse(
        localStorage.getItem("receipt") || "null"
    );

    if (!r) {

        el.innerHTML =
            "<p>No receipt found. Complete booking first.</p>";

        return;

    }

    let food = r.food.length

        ? r.food.map(f => `
            <tr>
                <td>${f.name} × ${f.quantity}</td>
                <td>${fmt(f.amount)}</td>
            </tr>
        `).join("")

        : `
            <tr>
                <td>No food ordered</td>
                <td>₹0</td>
            </tr>
        `;

    el.innerHTML = `

        <h2>🎬 CineBook Receipt</h2>

        <p><strong>${r.status}</strong></p>

        <table>

            <tr>
                <td>Booking ID</td>
                <td>${r.bookingId}</td>
            </tr>

            <tr>
                <td>Transaction ID</td>
                <td>${r.transactionId}</td>
            </tr>

            <tr>
                <td>Date</td>
                <td>${r.date}</td>
            </tr>

            <tr>
                <td>Movie</td>
                <td>${r.movie}</td>
            </tr>

            <tr>
                <td>Seats</td>
                <td>${r.seats.join(", ")}</td>
            </tr>

            <tr>
                <td>Tickets</td>
                <td>${fmt(r.ticketAmount)}</td>
            </tr>

            ${food}

            <tr>
                <td>Food total</td>
                <td>${fmt(r.foodAmount)}</td>
            </tr>

            <tr>
                <td><strong>Grand total</strong></td>
                <td><strong>${fmt(r.total)}</strong></td>
            </tr>

            <tr>
                <td>Payment method</td>
                <td>${r.method}</td>
            </tr>

            <tr>
                <td>Payment status</td>
                <td>Demo only — not charged</td>
            </tr>

        </table>

    `;

}

// RUN ALL PAGE FUNCTIONS

seatPage();
foodPage();
paymentPage();
receiptPage();
