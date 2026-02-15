# E-commerce Microservices Backend

Node.js (Express) microservices-based e-commerce backend with **API Gateway**, **Auth Service**, and **Product Service**. Clients communicate **only** with the API Gateway (port 5000).

## Architecture

```
                AUTH SERVICE (5001)
                      ↑
                      |
                API GATEWAY (5000)  ←  Clients connect here only
                      |
                      ↓
              PRODUCT SERVICE (5002)
```

## Tech Stack

- **Node.js** + **Express**
- **MongoDB** (Mongoose)
- **JWT** (jsonwebtoken)
- **bcrypt** (password hashing)
- **http-proxy-middleware** (gateway)
- **Swagger** (OpenAPI docs)

## Prerequisites

- Node.js 18+
- MongoDB running locally or connection URI

## Setup

1. **Clone / open project** and install dependencies:

   ```bash
   npm run install:all
   ```

2. **Environment**

   Copy `.env.example` to `.env` in the **project root**. All three services read from this file.

   Required variables:

   - `JWT_SECRET` – same value for gateway and auth-service (e.g. a long random string)
   - `MONGODB_URI` – auth DB (e.g. `mongodb://localhost:27017/ecommerce_auth`)
   - `MONGODB_URI_PRODUCTS` – products DB (e.g. `mongodb://localhost:27017/ecommerce_products`)

3. **Run all services** (3 terminals or one with concurrently):

   ```bash
   # Terminal 1 – Auth Service
   npm run start:auth

   # Terminal 2 – Product Service
   npm run start:product

   # Terminal 3 – API Gateway
   npm run start:gateway
   ```

   Or from root (if you have `concurrently`):

   ```bash
   npm run dev
   ```

4. **MongoDB databases** – See [MongoDB database setup](#mongodb-database-setup-step-by-step) below.

5. **Verify** – Open `http://localhost:5000/api-docs` in a browser; you should see Swagger.

---

## Docker

Run the whole stack (API Gateway, Auth Service, Product Service, MongoDB) with Docker:

1. **Optional:** Create a `.env` in the project root and set `JWT_SECRET` (or it will use a default).

2. **Build and start:**
   ```bash
   docker compose up --build
   ```
   Or in the background:
   ```bash
   docker compose up -d --build
   ```

3. **Use the API** at `http://localhost:5000` (Swagger) or `http://localhost:5000/api-docs`. MongoDB is on `localhost:27017` if you need to connect from the host.

4. **Stop:**
   ```bash
   docker compose down
   ```
   Add `-v` to remove the MongoDB data volume: `docker compose down -v`.

**Docker layout:**
- `api-gateway/Dockerfile` – Gateway image (port 5000)
- `auth-service/Dockerfile` – Auth service image (port 5001)
- `product-service/Dockerfile` – Product service image (port 5002)
- `docker-compose.yml` – Orchestrates all services + MongoDB

---

## Step 6: Run and verify (detailed)

Follow these steps in order.

### 6.1 – Open a terminal in the project root

```bash
cd "c:\Users\sures\OneDrive\Desktop\new backend"
```

### 6.2 – Ensure MongoDB is running

- **Windows:** Open **Services** and check that **MongoDB** is running, or run `mongod` from a separate terminal.
- **macOS/Linux:** `sudo systemctl start mongod` or `brew services start mongodb-community`.
- If MongoDB is not installed, see [MongoDB database setup](#mongodb-database-setup-step-by-step) below.

### 6.3 – Create and fill your `.env` file

1. In the project root, copy the example env file:

   ```bash
   copy .env.example .env
   ```

   (On macOS/Linux use: `cp .env.example .env`.)

2. Open `.env` in an editor and set at least:

   - **JWT_SECRET** – Use a long random string (e.g. 32+ characters). Same value is used by the gateway and auth service.
   - **MONGODB_URI** – Auth database. Example: `mongodb://localhost:27017/ecommerce_auth`
   - **MONGODB_URI_PRODUCTS** – Products database. Example: `mongodb://localhost:27017/ecommerce_products`

   Example `.env`:

   ```
   JWT_SECRET=myVerySecretKey123ChangeInProduction456
   MONGODB_URI=mongodb://localhost:27017/ecommerce_auth
   MONGODB_URI_PRODUCTS=mongodb://localhost:27017/ecommerce_products
   GATEWAY_PORT=5000
   AUTH_PORT=5001
   PRODUCT_PORT=5002
   AUTH_SERVICE_URL=http://localhost:5001
   PRODUCT_SERVICE_URL=http://localhost:5002
   ```

3. Save the file.

### 6.4 – Install dependencies (if not done)

From the project root:

```bash
npm install
cd api-gateway    && npm install && cd ..
cd auth-service   && npm install && cd ..
cd product-service && npm install && cd ..
```

Or use the root script (if you added it): `npm run install:all`.

### 6.5 – Start the three services

You need all three running. Use **one** of these options.

**Option A – Three separate terminals (recommended for first run)**

1. **Terminal 1 – Auth Service**
   ```bash
   cd "c:\Users\sures\OneDrive\Desktop\new backend"
   npm run start:auth
   ```
   Wait until you see: `[Auth Service] Running on port 5001` and `[Auth Service] MongoDB connected`.

2. **Terminal 2 – Product Service**
   ```bash
   cd "c:\Users\sures\OneDrive\Desktop\new backend"
   npm run start:product
   ```
   Wait until you see: `[Product Service] Running on port 5002` and `[Product Service] MongoDB connected`.

3. **Terminal 3 – API Gateway**
   ```bash
   cd "c:\Users\sures\OneDrive\Desktop\new backend"
   npm run start:gateway
   ```
   Wait until you see: `[API Gateway] Running on port 5000`.

**Option B – Single command (from project root)**

```bash
npm run dev
```

This starts auth, product, and gateway together (requires `concurrently` installed at root).

### 6.6 – Verify that everything works

1. **Swagger (Gateway)**  
   Open in browser: **http://localhost:5000/api-docs**  
   You should see the Gateway API documentation.

2. **Register a user**  
   In Swagger, use **POST /auth/register** with body:
   ```json
   {
     "name": "Test User",
     "email": "test@example.com",
     "password": "password123"
   }
   ```
   You should get a 201 response with `token` in the response body.

3. **Login**  
   Use **POST /auth/login** with:
   ```json
   {
     "email": "test@example.com",
     "password": "password123"
   }
   ```
   Copy the `token` from the response.

4. **Create a product**  
   Use **POST /products**, click **Authorize**, paste the token as `Bearer <token>`, then send body:
   ```json
   {
     "name": "My Product",
     "description": "Test product",
     "price": 19.99
   }
   ```
   You should get 201 and see the created product.

5. **List products**  
   Use **GET /products** (no auth). You should see an array containing the product you created.

If all of the above work, the backend is running correctly.

---

## MongoDB database setup (step by step)

MongoDB **creates a database the first time you write data** to it. You do **not** have to create `ecommerce_auth` or `ecommerce_products` manually for the app to work. The steps below are for understanding and, if you want, creating the databases yourself.

### Prerequisites

- **MongoDB** installed on your machine ([Download MongoDB](https://www.mongodb.com/try/download/community)).
- **MongoDB Server** running (default port **27017**).

### Method 1: Let the application create the databases (easiest)

1. Set in your `.env`:
   - `MONGODB_URI=mongodb://localhost:27017/ecommerce_auth`
   - `MONGODB_URI_PRODUCTS=mongodb://localhost:27017/ecommerce_products`
2. Start **Auth Service** and **Product Service** (as in Step 6 above).
3. **Auth DB:** Register at least one user via **POST /auth/register** (through the gateway).  
   MongoDB will create the database **ecommerce_auth** and the collection **users** when the first user is saved.
4. **Products DB:** Create at least one product via **POST /products** (with a valid JWT).  
   MongoDB will create the database **ecommerce_products** and the collection **products** when the first product is saved.

No manual database creation is required.

---

### Method 2: Create databases using MongoDB Shell (mongosh)

Use this if you want to create the databases (and optionally collections) before running the app.

#### Step 1 – Start MongoDB

- **Windows:** Start the **MongoDB** service or run `mongod` in a terminal.
- **macOS:** `brew services start mongodb-community` or run `mongod`.
- **Linux:** `sudo systemctl start mongod`.

#### Step 2 – Open MongoDB Shell

Open a new terminal and run:

```bash
mongosh
```

(On older setups the command might be `mongo`.)

#### Step 3 – Create the Auth database and users collection

In the `mongosh` prompt:

```javascript
// Switch to (or create) the auth database
use ecommerce_auth

// Create the "users" collection by inserting an empty doc (optional; app will create it too)
db.createCollection("users")

// Optional: show collections
show collections
```

You should see `users`. The database `ecommerce_auth` now exists.

#### Step 4 – Create the Products database and products collection

Still in `mongosh`:

```javascript
// Switch to (or create) the products database
use ecommerce_products

// Create the "products" collection
db.createCollection("products")

// Optional: show collections
show collections
```

You should see `products`. The database `ecommerce_products` now exists.

#### Step 5 – (Optional) Verify both databases

```javascript
show dbs
```

You should see `ecommerce_auth` and `ecommerce_products` in the list.

#### Step 6 – Exit mongosh

```javascript
exit
```

After this, your `.env` can use:

- `MONGODB_URI=mongodb://localhost:27017/ecommerce_auth`
- `MONGODB_URI_PRODUCTS=mongodb://localhost:27017/ecommerce_products`

and the Auth and Product services will connect to these databases.

---

### Method 3: Create databases using MongoDB Compass (GUI)

1. **Install MongoDB Compass**  
   [Download MongoDB Compass](https://www.mongodb.com/products/compass) and install it.

2. **Connect**  
   Open Compass. Use connection string:
   ```
   mongodb://localhost:27017
   ```
   Click **Connect**.

3. **Create Auth database**  
   - Click **Create Database**.  
   - **Database name:** `ecommerce_auth`  
   - **Collection name:** `users`  
   - Click **Create Database**.

4. **Create Products database**  
   - Click **Create Database** again.  
   - **Database name:** `ecommerce_products`  
   - **Collection name:** `products`  
   - Click **Create Database**.

5. **Verify**  
   In the left sidebar you should see:
   - `ecommerce_auth` → `users`
   - `ecommerce_products` → `products`

Your app can now use the same URIs in `.env` as above.

---

### Summary: which method to use

| Goal                         | What to do                                                |
|-----------------------------|------------------------------------------------------------|
| Just run the app            | Use **Method 1** (no manual DB creation).                 |
| Create DBs before first run  | Use **Method 2** (mongosh) or **Method 3** (Compass).     |
| Inspect or edit data later  | Use **MongoDB Compass** and connect to `localhost:27017`. |

---

## Ports

| Service        | Port | Description                    |
|----------------|------|--------------------------------|
| API Gateway    | 5000 | Single entry for all clients  |
| Auth Service   | 5001 | Registration, login, JWT      |
| Product Service| 5002 | Product CRUD                  |

## API (via Gateway – base URL `http://localhost:5000`)

### Auth (proxied to Auth Service)

| Method | Route              | Auth | Description        |
|--------|--------------------|------|--------------------|
| POST   | `/auth/register`   | No   | Register user      |
| POST   | `/auth/login`      | No   | Login, get JWT     |
| GET    | `/auth/validate-token` | Bearer | Validate JWT   |

### Products (proxied to Product Service)

| Method | Route           | Auth   | Description      |
|--------|-----------------|--------|------------------|
| GET    | `/products`     | No     | List all products|
| GET    | `/products/:id` | No     | Get one product  |
| POST   | `/products`     | Bearer | Create product   |
| PUT    | `/products/:id` | Bearer | Update product   |
| DELETE | `/products/:id` | Bearer | Delete (ADMIN only) |

## Security Rules

- **Token validation** is done at the **API Gateway** for protected routes.
- Only **logged-in users** (valid JWT) can create/update/delete products.
- **Only ADMIN** can delete products.
- Passwords are **hashed** with bcrypt in the Auth Service.

## Swagger

- **Gateway (recommended):** `http://localhost:5000/api-docs`
- Auth Service (direct): `http://localhost:5001/api-docs`
- Product Service (direct): `http://localhost:5002/api-docs`

## Example Flow

1. **Register:**  
   `POST http://localhost:5000/auth/register`  
   Body: `{ "name": "John", "email": "john@example.com", "password": "secret123" }`

2. **Login:**  
   `POST http://localhost:5000/auth/login`  
   Body: `{ "email": "john@example.com", "password": "secret123" }`  
   Use the returned `token` in the next steps.

3. **Create product:**  
   `POST http://localhost:5000/products`  
   Headers: `Authorization: Bearer <token>`  
   Body: `{ "name": "Widget", "description": "A widget", "price": 9.99 }`

4. **List products:**  
   `GET http://localhost:5000/products` (no auth)

5. **Delete product (ADMIN only):**  
   Register or set a user with `role: "ADMIN"`, login, then:  
   `DELETE http://localhost:5000/products/:id`  
   Headers: `Authorization: Bearer <admin_token>`

## Project Structure

```
├── api-gateway/          # Port 5000 – routing, JWT check
│   └── src/
├── auth-service/         # Port 5001 – register, login, validate-token
│   └── src/
├── product-service/      # Port 5002 – product CRUD
│   └── src/
├── .env.example
├── package.json
└── README.md
```

## License

MIT
