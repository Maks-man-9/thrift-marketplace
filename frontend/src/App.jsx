import { useEffect, useState } from "react";
import SellForm from "./SellForm";

function App() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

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

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <header className="max-w-5xl mx-auto mb-8 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">ThriftMarket</h1>
          <span className="text-sm text-gray-500">
            {products.length} items listed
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

        {loading ? (
          <p className="text-gray-600">Loading products...</p>
        ) : products.length === 0 ? (
          <p className="text-gray-600">
            No products yet. Click "+ Sell an Item" to add one!
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {products.map((product) => (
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
