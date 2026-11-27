import { useState } from "react";

function ProductModal({ product, onClose }) {
  const [copied, setCopied] = useState(false);

  if (!product) return null;

  const handleCopy = () => {
    if (!product.contact_info) return;
    navigator.clipboard.writeText(product.contact_info);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-2xl shadow-xl max-w-lg w-full overflow-hidden"
      >
        <div className="relative">
          {product.image ? (
            <img
              src={product.image}
              alt={product.title}
              className="w-full h-64 object-cover"
            />
          ) : (
            <div className="w-full h-40 bg-gray-100 flex items-center justify-center text-gray-400 text-sm">
              No image provided
            </div>
          )}

          <button
            onClick={onClose}
            className="absolute top-3 right-3 bg-white/90 hover:bg-white text-gray-800 rounded-full w-8 h-8 flex items-center justify-center font-bold shadow"
          >
            ✕
          </button>

          {product.is_sold && (
            <span className="absolute top-3 left-3 bg-red-600 text-white text-xs font-bold px-3 py-1 rounded-md shadow">
              SOLD
            </span>
          )}
        </div>

        <div className="p-6">
          <div className="flex justify-between items-start gap-4 mb-2">
            <h2 className="text-2xl font-bold text-gray-900">
              {product.title}
            </h2>
            <span className="text-2xl font-bold text-emerald-600">
              ${product.price}
            </span>
          </div>

          <div className="flex items-center gap-3 text-xs text-gray-500 mb-4">
            <span className="px-2.5 py-1 rounded-full bg-gray-100 text-gray-700 font-medium capitalize">
              Condition: {product.condition}
            </span>
            <span>
              Seller:{" "}
              <strong className="text-gray-800">
                {product.seller_username}
              </strong>
            </span>
          </div>

          <p className="text-sm text-gray-700 leading-relaxed mb-6">
            {product.description}
          </p>

          <div className="bg-gray-50 border border-gray-200 rounded-xl p-4">
            <p className="text-xs font-medium text-gray-500 uppercase mb-1">
              Contact Seller
            </p>
            {product.is_sold ? (
              <p className="text-sm text-red-600 font-medium">
                This item has already been sold.
              </p>
            ) : product.contact_info ? (
              <div className="flex items-center justify-between gap-3">
                <span className="text-base font-semibold text-gray-900">
                  {product.contact_info}
                </span>
                <button
                  onClick={handleCopy}
                  className="bg-emerald-600 text-white px-4 py-2 rounded-lg text-xs font-medium hover:bg-emerald-700"
                >
                  {copied ? "Copied!" : "Copy Contact"}
                </button>
              </div>
            ) : (
              <p className="text-sm text-gray-500">
                No contact info provided for this listing.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProductModal;
