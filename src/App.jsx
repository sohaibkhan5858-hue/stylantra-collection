import { useState } from "react";
import "./App.css";

const CATEGORIES = ["Men's Swati Shawl", "Women's Pashmina", "Peshawari Chappal"];

const initialProducts = [
  // Men's woolen Swati shawls
  { id: 1, name: "Black Swati Shawl", category: "Men's Swati Shawl", price: 6500, stock: 12, color: "#1c1c1c", image: "/images/black-s.jpg", description: "Hand-woven pure woolen Swati shawl in classic black." },
  { id: 2, name: "Camel Brown Swati Shawl", category: "Men's Swati Shawl", price: 7000, stock: 9, color: "#a67c52", image: "/images/brown-s.jpg", description: "Warm woolen shawl in a soft camel brown tone." },
  { id: 3, name: "Maroon Swati Shawl", category: "Men's Swati Shawl", price: 7500, stock: 7, color: "#6d1f2c", image: "/images/maroon.jpg", description: "Rich maroon woolen shawl for a bold winter look." },
  { id: 4, name: "Ivory White Swati Shawl", category: "Men's Swati Shawl", price: 6800, stock: 10, color: "#efe8d8", image: "/images/white-s.jpg", description: "Soft and heavy ivory woolen shawl with a traditional finish." },

  // Women's woolen pashmina
  { id: 5, name: "Black Embroidered Pashmina", category: "Women's Pashmina", price: 8500, stock: 8, color: "#1c1c1c", image: "/images/black-p.jpg", description: "Elegant black pashmina with a rich embroidered pattern." },
  { id: 6, name: "Brown Woolen Pashmina", category: "Women's Pashmina", price: 9000, stock: 6, color: "#5c3a21", image: "/images/brown-p.jpg", description: "Lightweight and warm pashmina in a deep brown shade." },
  { id: 7, name: "Floral Pattern Pashmina", category: "Women's Pashmina", price: 9500, stock: 5, color: "#3b3326", image: "/images/green-p.jpg", description: "Luxurious pashmina with a fine floral pattern." },
  { id: 8, name: "Red Embroidered Pashmina", category: "Women's Pashmina", price: 8800, stock: 11, color: "#8b1e2d", image: "/images/red-p.jpg", description: "Classic red pashmina with detailed embroidery." },

  // Peshawari chappal
  { id: 9, name: "Classic Black Peshawari Chappal", category: "Peshawari Chappal", price: 4500, stock: 15, color: "#1c1c1c", image: "/images/black.jpg", description: "Handmade genuine leather chappal with a sturdy sole." },
  { id: 10, name: "Brown Leather Peshawari Chappal", category: "Peshawari Chappal", price: 4800, stock: 13, color: "#5c2a21", image: "/images/brown.jpg", description: "Traditional brown leather chappal, comfortable fit." },
  { id: 11, name: "Grey Suede Peshawari Chappal", category: "Peshawari Chappal", price: 5200, stock: 10, color: "#8a8a85", image: "/images/gray.jpg", description: "Double-stitched grey chappal with a handcrafted finish." },
  { id: 12, name: "Saber Style Black Chappal", category: "Peshawari Chappal", price: 5500, stock: 8, color: "#1c1c1c", image: "/images/saber.jpg", description: "Slip-on style black chappal with a soft inner lining." },
];
const emptyForm = {
  name: "",
  category: CATEGORIES[0],
  price: "",
  stock: "",
  color: "#8b5e3c",
  image: "",
  description: "",
};

// Shows the photo; if it is missing or fails to load, shows the colour block instead
function ProductImage({ product }) {
  const [failed, setFailed] = useState(false);

  return (
    <div className="img-wrap" style={{ background: product.color }}>
      {product.image && !failed && (
        <img
          src={product.image}
          alt={product.name}
          onError={() => setFailed(true)}
        />
      )}
      <span className="tag">{product.category}</span>
    </div>
  );
}

export default function App() {
  const [products, setProducts] = useState(initialProducts);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState([]); // [{ id, qty }]
  const [error, setError] = useState("");
  const [fileKey, setFileKey] = useState(0); // used to reset the file input

  // ---------- CREATE + UPDATE ----------
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => setForm((f) => ({ ...f, image: reader.result }));
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || form.price === "" || form.stock === "") {
      setError("Please fill in name, price and stock.");
      return;
    }
    if (Number(form.price) < 0 || Number(form.stock) < 0) {
      setError("Price and stock cannot be negative.");
      return;
    }
    setError("");

    const cleaned = {
      ...form,
      name: form.name.trim(),
      price: Number(form.price),
      stock: Number(form.stock),
    };

    if (editingId === null) {
      // CREATE
      setProducts([...products, { ...cleaned, id: Date.now() }]);
    } else {
      // UPDATE
      setProducts(
        products.map((p) => (p.id === editingId ? { ...p, ...cleaned } : p))
      );
      setEditingId(null);
    }
    setForm(emptyForm);
    setFileKey(fileKey + 1);
  };

  const handleEdit = (product) => {
    setEditingId(product.id);
    setForm({
      name: product.name,
      category: product.category,
      price: product.price,
      stock: product.stock,
      color: product.color,
      image: product.image || "",
      description: product.description,
    });
    setFileKey(fileKey + 1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm(emptyForm);
    setError("");
    setFileKey(fileKey + 1);
  };

  // ---------- DELETE ----------
  const handleDelete = (id) => {
    if (!window.confirm("Delete this product?")) return;
    setProducts(products.filter((p) => p.id !== id));
    setCart(cart.filter((c) => c.id !== id));
    if (editingId === id) cancelEdit();
  };

  // ---------- CART ----------
  const addToCart = (id) => {
    const product = products.find((p) => p.id === id);
    const inCart = cart.find((c) => c.id === id);
    const currentQty = inCart ? inCart.qty : 0;
    if (currentQty >= product.stock) {
      alert("No more stock available for this item.");
      return;
    }
    if (inCart) {
      setCart(cart.map((c) => (c.id === id ? { ...c, qty: c.qty + 1 } : c)));
    } else {
      setCart([...cart, { id, qty: 1 }]);
    }
  };

  const removeFromCart = (id) => setCart(cart.filter((c) => c.id !== id));

  const cartItems = cart
    .map((c) => ({ ...products.find((p) => p.id === c.id), qty: c.qty }))
    .filter((i) => i.id);
  const cartTotal = cartItems.reduce((sum, i) => sum + i.price * i.qty, 0);
  const cartCount = cartItems.reduce((sum, i) => sum + i.qty, 0);

  // ---------- READ (filter + search) ----------
  const visibleProducts = products.filter((p) => {
    const matchCategory = filter === "All" || p.category === filter;
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase());
    return matchCategory && matchSearch;
  });

  return (
    <div className="app">
      <header className="header">
        <div>
          <h1>Stylantra Collection</h1>
          <p>Woolen Swati Shawls · Pashmina · Peshawari Chappal</p>
        </div>
        <div className="cart-badge">🛒 Cart: {cartCount}</div>
      </header>

      <main className="container">
        {/* ----- Product form (Create / Update) ----- */}
        <section className="card">
          <h2>{editingId === null ? "Add New Product" : "Edit Product"}</h2>
          <form className="form" onSubmit={handleSubmit}>
            <input name="name" placeholder="Product name" value={form.name} onChange={handleChange} />
            <select name="category" value={form.category} onChange={handleChange}>
              {CATEGORIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
            <input name="price" type="number" placeholder="Price (PKR)" value={form.price} onChange={handleChange} />
            <input name="stock" type="number" placeholder="Stock quantity" value={form.stock} onChange={handleChange} />
            <label className="color-label">
              Colour
              <input name="color" type="color" value={form.color} onChange={handleChange} />
            </label>
            <label className="file-label">
              Product photo
              <input key={fileKey} type="file" accept="image/*" onChange={handleImageUpload} />
            </label>
            {form.image && (
              <div className="preview">
                <img src={form.image} alt="Preview" />
                <button type="button" className="btn small" onClick={() => setForm({ ...form, image: "" })}>
                  Remove photo
                </button>
              </div>
            )}
            <textarea name="description" placeholder="Description" value={form.description} onChange={handleChange} />
            {error && <p className="error">{error}</p>}
            <div className="btn-row">
              <button type="submit" className="btn primary">
                {editingId === null ? "Add Product" : "Update Product"}
              </button>
              {editingId !== null && (
                <button type="button" className="btn" onClick={cancelEdit}>
                  Cancel
                </button>
              )}
            </div>
          </form>
        </section>

        {/* ----- Filters ----- */}
        <section className="toolbar">
          <input
            className="search"
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <div className="tabs">
            {["All", ...CATEGORIES].map((c) => (
              <button
                key={c}
                className={`tab ${filter === c ? "active" : ""}`}
                onClick={() => setFilter(c)}
              >
                {c}
              </button>
            ))}
          </div>
        </section>

        {/* ----- Product list (Read) ----- */}
        <section className="grid">
          {visibleProducts.length === 0 && <p className="empty">No products found.</p>}
          {visibleProducts.map((p) => (
            <article className="product" key={p.id}>
              <ProductImage product={p} />
              <div className="info">
                <h3>{p.name}</h3>
                <p className="desc">{p.description}</p>
                <p className="price">Rs. {p.price.toLocaleString()}</p>
                <p className={`stock ${p.stock === 0 ? "out" : ""}`}>
                  {p.stock === 0 ? "Out of stock" : `In stock: ${p.stock}`}
                </p>
                <div className="btn-row">
                  <button className="btn primary" disabled={p.stock === 0} onClick={() => addToCart(p.id)}>
                    Add to Cart
                  </button>
                  <button className="btn" onClick={() => handleEdit(p)}>Edit</button>
                  <button className="btn danger" onClick={() => handleDelete(p.id)}>Delete</button>
                </div>
              </div>
            </article>
          ))}
        </section>

        {/* ----- Cart ----- */}
        <section className="card">
          <h2>Your Cart</h2>
          {cartItems.length === 0 ? (
            <p>Your cart is empty.</p>
          ) : (
            <>
              <ul className="cart-list">
                {cartItems.map((i) => (
                  <li key={i.id}>
                    <span>{i.name} × {i.qty}</span>
                    <span>Rs. {(i.price * i.qty).toLocaleString()}</span>
                    <button className="btn danger small" onClick={() => removeFromCart(i.id)}>Remove</button>
                  </li>
                ))}
              </ul>
              <h3>Total: Rs. {cartTotal.toLocaleString()}</h3>
            </>
          )}
        </section>
      </main>

      <footer className="footer">© 2026 Stylantra Collection</footer>
    </div>
  );
}