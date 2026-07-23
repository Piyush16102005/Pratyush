<<<<<<< HEAD
# Pratyush - Quick Commerce Web Application

Pratyush is a production-ready Quick Commerce MVC application (similar to Blinkit, Zepto, Swiggy Instamart) built using **Node.js, Express.js, MongoDB, EJS, CSS3, and Vanilla JavaScript**.

It incorporates four user portals: **Customer, Admin, Seller, and Delivery Partner** with complete real-time location coordinate tracking via **Socket.io** and **Razorpay/CoD checkout flows**.

---

## ⚡ Tech Stack

*   **Runtime & Server**: Node.js, Express.js
*   **Database**: MongoDB (Mongoose)
*   **Templating Engine**: EJS (Embedded JavaScript)
*   **Styling**: Custom CSS3 variables, Glassmorphism, animations, and responsive Light/Dark theme switching
*   **Sockets**: Socket.io (for order states and coordinates broadcasts)
*   **Payments**: Razorpay SDK (with Mock card sandbox gateway fallback)
*   **Mailers**: Nodemailer (with Console Logger development fallback)
*   **File Uploads**: Multer (with Cloudinary & Local upload fallback wrappers)
*   **Security**: Helmet, bcryptjs, JWT (stored in HttpOnly cookies), Rate Limiters

---

## 📂 Project Structure

```text
/
├── config/             # Database connection, Mailers, Cloudinary client setup
├── controllers/        # Core business logic (auth, user, product, cart, orders, etc.)
├── middleware/         # Auth guards, security rate-limit, uploads configurations
├── models/             # Mongoose schemas (User, Product, Order, Review, Category, etc.)
├── public/             # Static assets (custom styling sheets, client JS scripts, uploads)
├── routes/             # Partitioned routing endpoints
├── utils/              # Helper OTP calculations, mail templates, DB seeders
├── views/              # EJS templates for all portals and screens
├── .env                # Port configuration and API credentials
├── package.json        # NPM dependencies
└── server.js           # Main bootstrap file (Express server, Socket.io channels)
```

---

## 🔑 Seeder Credentials

The database automatically seeds test accounts and store catalog items on startup. Use these credentials to explore the portals:

| Role | Username / Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@pratyush.com` | `adminpassword123` |
| **Seller** | `seller@pratyush.com` | `sellerpassword123` |
| **Delivery Partner** | `delivery@pratyush.com` | `riderpassword123` |
| **Customer** | `customer@pratyush.com` | `customerpassword123` |

---

## ⚙️ Installation & Usage

### 1. Requirements
Ensure **MongoDB** is running locally on port `27017` (e.g. `mongodb://127.0.0.1:27017/pratyush`).

### 2. Run the App
Launch the server:
```bash
node server.js
```

### 3. Open Browser
Open your browser and navigate to:
[http://localhost:3000](http://localhost:3000)
=======
# Pratyush
>>>>>>> 7f544580ff9ea818eb07a7348d20c66d5dc5f5f3
