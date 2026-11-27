import { useEffect, useState } from "react";
import SellForm from "./SellForm";

function App() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCondition, setSelectedCondition] = useState("all");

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

  const handleProductAdded = (newProduct) => {
    setProducts([newProduct, ...products]);
    setShowForm(false);
  };

  // Filter products by search text and condition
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
      <header className="max-w-5xl mx-auto mb-8 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">ThriftMarket</h1>
          <span className="text-sm text-gray-500">
            Showing {filteredProducts.length} of {products.length} items
          </span>
        </div>

        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-gray-900 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-800"
        >
          {showForm ? "Close Form" : "+ Sell an Item"}
        </button>
      </header>

      <main className="max-w-5xl mx-auto">
        {showForm && (
          <SellForm
            onProductAdded={handleProductAdded}
            onCancel={() => setShowForm(false)}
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
            {filteredProducts.map((product) => (
              <div
                key={product.id}
                className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden flex flex-col justify-between"
              >
                {product.image && (
                  <img
                    src={product.image}
                    alt={product.title}
                    className="w-full h-48 object-cover"
                  />
                )}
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
                    <p className="text-sm text-gray-600 mb-4">
                      {product.description}
                    </p>
                  </div>

                  <div className="flex justify-between items-center pt-3 border-t border-gray-100">
                    <span className="text-xl font-bold text-emerald-600">
                      ${product.price}
                    </span>
                    <span className="text-xs text-gray-500">
                      by {product.seller_username}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
