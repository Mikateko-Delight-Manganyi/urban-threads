# Urban Threads Store

Urban Threads is a simple e-commerce web application for a fictional streetwear clothing brand. The app uses **Firebase Firestore** for products, users, and cart data, and **Firebase Authentication** for login and signup.

## Features
- Landing page (`index.html`)
- Product listing page (`shop.html`)
- Login and signup page (`login.html`)
- Cart and checkout summary page (`cart.html`)
- Dynamic product loading from Firestore
- Add to cart / remove from cart
- Cart totals and quantities per logged-in user
- Responsive design using Flexbox and CSS Grid

## Project Structure
```text
urban-threads/
├── index.html
├── shop.html
├── login.html
├── cart.html
├── styles.css
├── firestore.rules
├── sample-products.json
├── README.md
└── js/
    ├── app.js
    ├── auth.js
    ├── cart.js
    ├── firebase.js
    └── firebase-config.example.js
```

## Firebase Setup
1. Go to Firebase Console.
2. Create a project named **UrbanThreadsStore**.
3. Enable **Authentication** and turn on **Email/Password**.
4. Enable **Firestore Database**.
5. In Project Settings, create a Web App and copy the Firebase config.
6. Rename `js/firebase-config.example.js` to `js/firebase-config.js`.
7. Paste your Firebase config into that file.

## Firestore Collections
### `products`
Each document in the `products` collection should look like this:
```json
{
  "name": "Oversized Hoodie",
  "price": 49.99,
  "category": "Hoodies",
  "description": "Soft cotton hoodie in oversized fit.",
  "imageURL": "https://example.com/hoodie.jpg"
}
```

### `users`
A document is created for each signed-up user:
```json
{
  "name": "Student Name",
  "email": "student@example.com",
  "createdAt": "server timestamp"
}
```

### `users/{uid}/cart`
A subcollection stores cart items:
```json
{
  "productId": "abc123",
  "name": "Oversized Hoodie",
  "price": 49.99,
  "imageURL": "https://example.com/hoodie.jpg",
  "quantity": 2
}
```

## How to Seed Products
1. Open Firestore Database.
2. Create a collection called `products`.
3. Add product documents manually using the data in `sample-products.json`.

## Running the Project
Because the app uses ES modules, run it with a local web server.

### Option 1: VS Code Live Server
- Install the **Live Server** extension.
- Right-click `index.html` and choose **Open with Live Server**.

### Option 2: Python
```bash
python -m http.server 8000
```
Then open `http://localhost:8000`.

## GitHub Deliverable
1. Create a new GitHub repository.
2. Upload all project files.
3. Copy your GitHub repo link and submit it.

## Loom Video Checklist
In your Loom video, explain:
1. The file structure
2. Firebase configuration
3. Authentication flow (signup/login/logout)
4. Firestore product loading
5. Cart add/remove/update logic
6. Responsive design and pages

## Notes
- This is a student demo app, so checkout is simulated with an alert.
- You still need to create your own Firebase project and add your actual config details.
