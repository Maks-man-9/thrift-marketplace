import { useEffect, useState } from "react";
import SellForm from "./SellForm";
import AuthForm from "./AuthForm";
import ProductModal from "./ProductModal";

function App() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showSellForm, setShowSellForm] = useState(false);
  const [showAuthForm, setShowAuthForm] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCondition, setSelectedCondition] = useState("all");

  const [user, setUser] = useState(() => {
    const token = localStorage.getItem("token");
    const username = localStorage.getItem("username");
    return token && username ? { token, username } : null;
  });

  useEffect(() => {
    fetch("http://127.0.0.1:8000/api/products/")
      .then((res) => res.json())
      .then((data) => {
        setProducts(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching products:", err);
        setLoading(false);
      });
  }, []);

  const handleAuthSuccess = (data) => {
    localStorage.setItem("token", data.token);
    localStorage.setItem("username", data.username);
    setUser({ token: data.token, username: data.username });
    setShowAuthForm(false);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("username");
    setUser(null);
    setShowSellForm(false);
  };

  const handleProductAdded = (newProduct) => {
    setProducts([newProduct, ...products]);
    setShowSellForm(false);
  };

  const handleToggleSold = async (e, product) => {
    e.stopPropagation();
    try {
      const res = await fetch(
        `http://127.0.0.1:8000/api/products/${product.id}/`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Token ${user.token}`,
          },
          body: JSON.stringify({ is_sold: !product.is_sold }),
        },
      );

      if (res.ok) {
        const updated = await res.json();
        setProducts(products.map((p) => (p.id === updated.id ? updated : p)));
      }
    } catch (err) {
      console.error("Error updating product:", err);
    }
  };

  const handleDelete = async (e, productId) => {
    e.stopPropagation();
    if (!window.confirm("Are you sure you want to delete this listing?"))
      return;

    try {
      const res = await fetch(
        `http://127.0.0.1:8000/api/products/${productId}/`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Token ${user.token}`,
          },
        },
      );

      if (res.ok) {
        setProducts(products.filter((p) => p.id !== productId));
      }
    } catch (err) {
      console.error("Error deleting product:", err);
    }
  };

  const filteredProducts = products.filter((product) => {
    const matchesSearch =
      product.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.description.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCondition =
      selectedCondition === "all" || product.condition === selectedCondition;

    return matchesSearch && matchesCondition;
  });

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <header className="max-w-5xl mx-auto mb-8 flex flex-wrap gap-4 justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">ThriftMarket</h1>
          <span className="text-sm text-gray-500">
            Showing {filteredProducts.length} of {products.length} items
          </span>
        </div>

        <div className="flex items-center gap-3">
          {user ? (
            <>
              <span className="text-sm text-gray-600">
                Hi, <strong className="text-gray-900">{user.username}</strong>
              </span>
              <button
                onClick={() => setShowSellForm(!showSellForm)}
                className="bg-gray-900 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-800"
              >
                {showSellForm ? "Close Form" : "+ Sell an Item"}
              </button>
              <button
                onClick={handleLogout}
                className="bg-gray-200 text-gray-700 px-3 py-2 rounded-lg text-sm font-medium hover:bg-gray-300"
              >
                Log Out
              </button>
            </>
          ) : (
            <button
              onClick={() => setShowAuthForm(!showAuthForm)}
              className="bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-emerald-700"
            >
              {showAuthForm ? "Close" : "Log In / Sign Up"}
            </button>
          )}
        </div>
      </header>

      <main className="max-w-5xl mx-auto">
        {showAuthForm && !user && (
          <AuthForm
            onAuthSuccess={handleAuthSuccess}
            onCancel={() => setShowAuthForm(false)}
          />
        )}

        {showSellForm && user && (
          <SellForm
            token={user.token}
            onProductAdded={handleProductAdded}
            onCancel={() => setShowSellForm(false)}
          />
        )}

        {/* Search & Filter Bar */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 mb-6 flex flex-col sm:flex-row gap-4 justify-between items-center">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search jackets, shoes, electronics..."
            className="w-full sm:w-80 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />

          <div className="flex flex-wrap gap-2">
            {[
              { value: "all", label: "All" },
              { value: "new", label: "Like New" },
              { value: "good", label: "Gently Used" },
              { value: "fair", label: "Well Worn" },
            ].map((option) => (
              <button
                key={option.value}
                onClick={() => setSelectedCondition(option.value)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                  selectedCondition === option.value
                    ? "bg-emerald-600 text-white"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        {/* Product Grid */}
        {loading ? (
          <p className="text-gray-600">Loading products...</p>
        ) : filteredProducts.length === 0 ? (
          <p className="text-gray-600">No items match your search.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {filteredProducts.map((product) => {
              const isOwner = user && user.username === product.seller_username;

              return (
                <div
                  key={product.id}
                  onClick={() => setSelectedProduct(product)}
                  className={`cursor-pointer bg-white rounded-xl shadow-sm overflow-hidden flex flex-col justify-between hover:shadow-md transition ${
                    product.is_promoted
                      ? "border-2 border-amber-400 ring-1 ring-amber-200"
                      : "border border-gray-200"
                  } ${product.is_sold ? "opacity-70" : ""}`}
                >
                  <div className="relative">
                    {product.image && (
                      <img
                        src={product.image}
                        alt={product.title}
                        className="w-full h-48 object-cover"
                      />
                    )}
                    {product.is_sold && (
                      <span className="absolute top-3 left-3 bg-red-600 text-white text-xs font-bold px-2.5 py-1 rounded-md shadow">
                        SOLD
                      </span>
                    )}
                    {product.is_promoted && !product.is_sold && (
                      <span className="absolute top-3 right-3 bg-amber-400 text-amber-950 text-xs font-bold px-2.5 py-1 rounded-md shadow">
                        ★ Featured
                      </span>
                    )}
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-start mb-2">
                        <h2 className="text-lg font-semibold text-gray-900">
                          {product.title}
                        </h2>
                        <span className="text-xs font-medium px-2 py-1 rounded-full bg-gray-100 text-gray-700 capitalize">
                          {product.condition}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                        {product.description}
                      </p>
                    </div>

                    <div>
                      <div className="flex justify-between items-center pt-3 border-t border-gray-100">
                        <span className="text-xl font-bold text-emerald-600">
                          ${product.price}
                        </span>
                        <span className="text-xs text-gray-500">
                          by {product.seller_username}
                        </span>
                      </div>

                      {isOwner && (
                        <div className="flex gap-2 mt-3 pt-3 border-t border-gray-100">
                          <button
                            onClick={(e) => handleToggleSold(e, product)}
                            className="flex-1 text-xs font-medium py-1.5 rounded-lg bg-gray-100 text-gray-800 hover:bg-gray-200"
                          >
                            {product.is_sold
                              ? "Mark Available"
                              : "Mark as Sold"}
                          </button>
                          <button
                            onClick={(e) => handleDelete(e, product.id)}
                            className="text-xs font-medium px-3 py-1.5 rounded-lg bg-red-50 text-red-600 hover:bg-red-100"
                          >
                            Delete
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      <ProductModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
      />
    </div>
  );
}

export default App;
