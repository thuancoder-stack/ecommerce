import React, { useContext } from "react";
import { Link } from "react-router-dom";
import Ratting from "../components/Ratting";
import { CartContext } from "../contexts/CartContext";

const ProductCards = ({ GridList, products }) => {
  const { addToCart } = useContext(CartContext);

  return (
    <div className="row justify-content-center">
      {products.map((product) =>
        GridList ? (
          /* ================= GRID VIEW ================= */
          <div key={product.id} className="col-lg-4 col-md-6 col-12 mb-4">
            <div className="product-item text-center">
              <div className="product-thumb position-relative overflow-hidden">
                <img
                  src={product.img}
                  alt={product.name}
                  className="img-fluid"
                />

                {/* ===== HOVER ICONS ===== */}
                <div className="product-hover-actions d-flex">
                  <Link to={`/shop/${product.id}`} className="action-btn">
                    <i className="icofont-eye" />
                  </Link>

                  <button className="action-btn">
                    <i className="icofont-heart" />
                  </button>

                  <button
                    className="action-btn"
                    onClick={() => addToCart(product)}
                  >
                    <i className="icofont-cart" />
                  </button>
                </div>
              </div>

              <div className="product-content mt-3">
                <h6>
                  <Link to={`/shop/${product.id}`}>{product.name}</Link>
                </h6>
                <Ratting />
                <h6 className="mt-2">${product.price}</h6>
              </div>
            </div>
          </div>
        ) : (
          /* ================= LIST VIEW ================= */
          <div key={product.id} className="col-12 mb-4">
            <div className="product-list-item d-flex gap-4 border p-3 rounded align-items-center">
              <img
                src={product.img}
                alt={product.name}
                style={{ width: "160px" }}
              />

              <div className="flex-grow-1">
                <h5>
                  <Link to={`/shop/${product.id}`}>{product.name}</Link>
                </h5>

                <Ratting />

                <h6 className="text-warning mt-2">${product.price}</h6>

                <div className="d-flex gap-2 mt-3">
                  <Link to={`/shop/${product.id}`} className="btn btn-outline-warning btn-sm">
                    View
                  </Link>

                  <button className="btn btn-outline-danger btn-sm">
                    <i className="icofont-heart" />
                  </button>

                  <button
                    className="btn btn-warning btn-sm text-white"
                    onClick={() => addToCart(product)}
                  >
                    <i className="icofont-cart" /> Add to cart
                  </button>
                </div>
              </div>
            </div>
          </div>
        )
      )}

      {/* ================= INLINE CSS ================= */}
      <style>{`
        .product-hover-actions {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          gap: 12px;
          opacity: 0;
          pointer-events: none;
          transition: all 0.3s ease;
        }

        .product-thumb:hover .product-hover-actions {
          opacity: 1;
          pointer-events: auto;
        }

        .action-btn {
          width: 38px;
          height: 38px;
          border-radius: 50%;
          background: #ff6a00;
          display: flex;
          align-items: center;
          justify-content: center;
          border: none;
          transition: all 0.25s ease;
        }

        .action-btn i {
          color: #fff !important;
          font-size: 16px;
        }

        .action-btn:hover {
          background: #e65c00;
          transform: scale(1.1);
        }
      `}</style>
    </div>
  );
};

export default ProductCards;
