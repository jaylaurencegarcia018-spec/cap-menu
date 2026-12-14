const PRODUCTS = [
  // ICED COFFEE
  { id: 1, category: "ICED COFFEE", name: "Caramel Macchiato", price: 70, cost: 40.77, image: "images/caramel macchiato.png" },
  { id: 2, category: "ICED COFFEE", name: "Mocha Latte", price: 70, cost: 40.58, image: "images/mocha latte.png" },
  { id: 3, category: "ICED COFFEE", name: "Coffee Latte", price: 65, cost: 31.32, image: "images/coffee latte.png" },
  { id: 4, category: "ICED COFFEE", name: "Spanish Latte", price: 65, cost: 30.04, image: "images/spanish latte.png" },
  { id: 5, category: "ICED COFFEE", name: "Vanilla Latte", price: 70, cost: 39.13, image: "images/vanilla latte.png" },
  { id: 6, category: "ICED COFFEE", name: "Pistachio Coffee Latte", price: 130, cost: 70.46, image: "images/pistachio coffee latte.png" },
  { id: 7, category: "ICED COFFEE", name: "Biscoff Latte", price: 100, cost: 57.31, image: "images/biscoff latte.png" },
  { id: 8, category: "ICED COFFEE", name: "Matcha Biscoff Latte", price: 125, cost: 68.04, image: "images/matcha biscoff latte.png" },
  { id: 9, category: "ICED COFFEE", name: "Nutella Coffee Latte", price: 95, cost: 58.99, image: "images/nutella coffee latte.png" },
  { id: 10, category: "ICED COFFEE", name: "Iced Americano", price: 60, cost: 27.91, image: "images/iced americano.png" },
  // NON COFFEE
  { id: 11, category: "NON COFFEE", name: "Cookies and Cream", price: 80, cost: 37.35, image: "images/cookies and cream.png" },
  { id: 12, category: "NON COFFEE", name: "Strawberry Matcha", price: 105, cost: 43.73, image: "images/strawberry matcha.png" },
  { id: 13, category: "NON COFFEE", name: "Matcha Oat Latte", price: 90, cost: 42.24, image: "images/matcha oat latte.png" },
  { id: 14, category: "NON COFFEE", name: "Strawberry Oat Latte", price: 115, cost: 33.80, image: "images/strawberry oat latte.png" },
  { id: 15, category: "NON COFFEE", name: "Salted Caramel", price: 75, cost: 27.50, image: "images/salted caramel.png" },
  { id: 16, category: "NON COFFEE", name: "Red Velvet Cheesecake", price: 80, cost: 38.29, image: "images/red velvet.png" },
    // SEASALT SERIES
  { id: 50, category: "SEASALT SERIES", name: "Seasalt Latte", price: 90, cost: 51, image: "images/Seasalt Latte.png" },
  { id: 51, category: "SEASALT SERIES", name: "Matcha Seasalt", price: 110, cost: 54, image: "images/Matcha Seasalt.png" },
  { id: 52, category: "SEASALT SERIES", name: "Biscoff Seasalt", price: 120, cost: 68, image: "images/Biscoff Seasalt.png" },
  { id: 53, category: "SEASALT SERIES", name: "Mocha Seasalt", price: 95, cost: 61, image: "images/Mocha Seasalt.png" },
  // SPECIAL DRINKS
  { id: 17, category: "SPECIAL DRINKS", name: "Tiramisu Latte", price: 185, cost: 100, image: "images/tiramisu latte.png" },
  { id: 18, category: "SPECIAL DRINKS", name: "Biscoff Tiramisu Latte", price: 215, cost: 100, image: "images/biscoff tiramisu latte.png" },
  // SODA / MOCKTAIL
  { id: 19, category: "SODA / MOCKTAIL", name: "Blue Lemon Soda", price: 80, cost: 59.65, image: "images/blue lemon soda.png" },
  { id: 20, category: "SODA / MOCKTAIL", name: "Blueberry Soda", price: 50, cost: 20.05, image: "images/blueberry soda.png" },
  { id: 21, category: "SODA / MOCKTAIL", name: "Lychee Soda", price: 50, cost: 20.05, image: "images/lychee soda.png" },
  { id: 22, category: "SODA / MOCKTAIL", name: "Green Apple Soda", price: 50, cost: 20.05, image: "images/green apple soda.png" },
  // TIRAMISU CAKES
  { id: 23, category: "TIRAMISU CAKES", name: "Tiramisu Cake", price: 150, cost: 150, image: "images/tiramisu cake.png" },
  { id: 24, category: "TIRAMISU CAKES", name: "Biscoff Cake", price: 180, cost: 180, image: "images/biscoff cake.png" },
  // CROFFLE
  { id: 37, category: "CROFFLE", name: "Pork Floss", price: 50, cost: 50, image: "images/pork floss.png" },
  { id: 38, category: "CROFFLE", name: "Oreo Croffle", price: 90, cost: 61.22, image: "images/Oreo Croffle.png" },
  { id: 39, category: "CROFFLE", name: "Nutella Almond", price: 95, cost: 67.85, image: "images/nutella.png" },
  { id: 40, category: "CROFFLE", name: "Strawberry", price: 85, cost: 61.37, image: "images/strawberry.png" },
  { id: 41, category: "CROFFLE", name: "Biscoff", price: 105, cost: 67.50, image: "images/biscoff.png" },
  { id: 42, category: "CROFFLE", name: "Plain", price: 65, cost: 41.87, image: "images/plain.png" },
  // COOKIES
  { id: 25, category: "COOKIES", name: "Belgian Chocolate Chip", price: 43, cost: 18.14, image: "images/belgian chocolate chip.png" },
  { id: 26, category: "COOKIES", name: "Walnut Chocolate Chip", price: 40, cost: 20.63, image: "images/walnut chocolate chip.png" },
  { id: 27, category: "COOKIES", name: "Red Velvet Creamcheese", price: 45, cost: 25.75, image: "images/red velvet creamcheese.png" },
  { id: 28, category: "COOKIES", name: "Rocky Road", price: 40, cost: 22.42, image: "images/rocky road.png" },
  { id: 43, category: "COOKIES", name: "Red Velvet", price: 43, cost: 23.09, image: "images/red velvet cookies.png" },
  // OTHERS
  { id: 29, category: "OTHERS", name: "Biscoff DCC", price: 85, cost: 35.36, image: "images/bisscoff DCC.png" },
  { id: 44, category: "OTHERS", name: "Pistachio DCC", price: 90, cost: 42.26, image: "images/Pistachio DCC.png" },
  { id: 30, category: "OTHERS", name: "MUSUBI", price: 50, cost: 30.42, image: "images/musubi.png" },
  { id: 31, category: "OTHERS", name: "MUSUBI W/EGG", price: 55, cost: 35, image: "images/musubi with egg.png" },
  // ADD-ONS
  { id: 32, category: "ADD-ONS", name: "Extra Coffee", price: 15, cost: 10, image: "images/extra coffee.png" },
  { id: 33, category: "ADD-ONS", name: "Nata", price: 10, cost: 8, image: "images/nata.png" },
  { id: 34, category: "ADD-ONS", name: "Biscoff", price: 20, cost: 10, image: "images/biscoff toppings.png" },
  { id: 35, category: "ADD-ONS", name: "Strawberry Puree", price: 20, cost: 10, image: "images/strawberry puree.png" },
  { id: 36, category: "ADD-ONS", name: "Oreo Crunch", price: 15, cost: 8, image: "images/oreo crunch.png" },
];

const CATEGORIES = [
  "ALL",
  "ICED COFFEE",
  "NON COFFEE",
  "SEASALT SERIES",
  "SODA / MOCKTAIL",
  "COOKIES",
  "CROFFLE",
  "OTHERS",
  "SPECIAL DRINKS",
  "TIRAMISU CAKES",
  "ADD-ONS",
];

const CATEGORY_ICONS = {
  "ALL": "☕",
  "ICED COFFEE": "🧊",
  "SEASALT SERIES":"☕",
  "NON COFFEE": "🍵",
  "SPECIAL DRINKS": "✨",
  "SODA / MOCKTAIL": "🥤",
  "TIRAMISU CAKES": "🎂",
  "COOKIES": "🍪",
  "OTHERS": "🧁",
  "ADD-ONS": "➕",
  "CROFFLE": "🥐",
};
