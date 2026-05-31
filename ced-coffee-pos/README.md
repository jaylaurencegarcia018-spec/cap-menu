# ☕ Coffee & Pastry — POS System

A complete Point of Sale web application for Coffee & Pastry shop.

## Features

- 🛒 **Orders Page** — Full POS interface with product categories, search, cart management, and checkout
- 📊 **Sales Page** — Sales tracking with profit computation, daily summaries, and reset functionality
- 🧾 **Receipt Page** — Printable receipts with order details
- 💾 **LocalStorage** — All data persists across page refreshes
- 📱 **Responsive** — Works on desktop and mobile

## Project Structure

```
ced-coffee-pos/
├── index.html       ← Orders / POS page
├── sales.html       ← Sales report page
├── receipt.html     ← Printable receipt
├── css/
│   └── style.css
├── js/
│   ├── products.js  ← Product data array
│   ├── orders.js    ← Order management logic
│   ├── sales.js     ← Sales report logic
│   └── receipt.js   ← Receipt rendering
└── images/
    ├── logo.png
    └── placeholder.png
```

## Deployment

### GitHub Pages
1. Push to a GitHub repository
2. Go to Settings → Pages → Source: main branch / root
3. Your site will be live at `https://yourusername.github.io/repo-name`

### Netlify
1. Drag and drop the `ced-coffee-pos` folder to [netlify.com/drop](https://app.netlify.com/drop)
2. Done — instant deploy!

## Adding Product Images

Replace `images/placeholder.png` with actual product images, or add individual images and update `products.js`:

```js
{ id: 1, ..., image: "images/spanish-latte.jpg" }
```

## LocalStorage Keys

| Key | Contents |
|-----|----------|
| `ced_sales` | All sales records |
| `ced_receipts` | All receipts |
| `ced_last_receipt` | Last confirmed receipt |
| `ced_print_receipt` | Receipt queued for printing |
