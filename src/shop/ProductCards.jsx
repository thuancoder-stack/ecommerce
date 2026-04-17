import React, { useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import Ratting from "../components/Ratting";
import { CartContext } from "../contexts/CartContext";
import { formatVND } from "../utils/currency";

const ProductCards = ({ GridList, products }) => {
  const { addToCart } = useContext(CartContext);
  const navigate = useNavigate();

  const handleQuickAdd = (product) => {
    // Nếu sản phẩm có biến thể (Size hoặc Màu), bắt buộc vào trang chi tiết để chọn
    const hasVariants = (product.sizes && product.sizes.length > 0) || (product.colors && product.colors.length > 0);

    if (hasVariants) {
      // Điều hướng về trang chi tiết
      navigate(`/shop/${product.id}`);
    } else {
      // Thêm thẳng vào giỏ nếu là sản phẩm thường
      addToCart({
        ...product,
        size: "N/A",
        color: "N/A",
        quantity: 1
      });
      alert("✅ Đã thêm vào giỏ hàng!");
    }
  };

  return (
    <div className={`row ${GridList ? "justify-content-center" : ""}`}>
      {products.map((product) =>
        GridList ? (
          /* ================= GRID VIEW ================= */
          <div key={product.id} className="col-lg-4 col-md-6 col-sm-6 col-12 mb-4">
            <div className="product-card shadow-sm border-0 h-100 bg-white">
              <div className="product-card-thumb overflow-hidden position-relative">
                <img
                  src={product.img}
                  alt={product.name}
                  className="product-img"
                  loading="lazy"
                />
                
                {/* ACTION OVERLAY */}
                <div className="product-card-overlay">
                  <div className="action-buttons">
                    <button 
                      className="btn-action" 
                      onClick={() => handleQuickAdd(product)}
                      title="Thêm vào giỏ"
                    >
                      <i className="icofont-cart"></i>
                    </button>
                    <Link 
                      to={`/shop/${product.id}`} 
                      className="btn-action"
                      title="Xem chi tiết"
                    >
                      <i className="icofont-eye"></i>
                    </Link>
                    <button className="btn-action" title="Yêu thích">
                      <i className="icofont-heart"></i>
                    </button>
                  </div>
                </div>

                {/* BADGE (Optional) */}
                {product.price < 500000 && (
                  <span className="product-badge bg-danger">Giảm giá</span>
                )}
              </div>

              <div className="product-card-body p-3 text-center">
                <div className="product-category small text-muted mb-1 text-uppercase">
                  {product.category}
                </div>
                <h6 className="product-title mb-2">
                  <Link to={`/shop/${product.id}`} className="text-dark text-decoration-none">
                    {product.name}
                  </Link>
                </h6>
                <div className="mb-2">
                  <Ratting />
                </div>
                <div className="product-price fw-bold text-warning fs-5">
                  {formatVND(Number(product.price))}
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* ================= LIST VIEW ================= */
          <div key={product.id} className="col-12 mb-4">
            <div className="product-card-list d-flex flex-column flex-sm-row shadow-sm bg-white overflow-hidden">
              <div className="product-list-thumb position-relative" style={{ minWidth: "220px" }}>
                <img
                  src={product.img}
                  alt={product.name}
                  className="product-img"
                />
                {product.price < 500000 && (
                  <span className="product-badge bg-danger">Giảm giá</span>
                )}
              </div>

              <div className="p-4 d-flex flex-column justify-content-center flex-grow-1">
                <div className="product-category small text-muted mb-1 text-uppercase">
                  {product.category}
                </div>
                <h5 className="mb-2">
                  <Link to={`/shop/${product.id}`} className="text-dark text-decoration-none">
                    {product.name}
                  </Link>
                </h5>
                <div className="mb-3">
                  <Ratting />
                </div>
                <p className="text-muted small mb-3 d-none d-md-block">
                  Sản phẩm chất lượng cao, thiết kế hiện đại phù hợp với phong cách trẻ trung, năng động.
                </p>
                <div className="d-flex align-items-center justify-content-between">
                  <div className="product-price fw-bold text-warning fs-4">
                    {formatVND(Number(product.price))}
                  </div>
                  <div className="d-flex gap-2">
                    <button
                      className="btn btn-warning text-white btn-sm px-3 rounded-pill fw-bold"
                      onClick={() => handleQuickAdd(product)}
                    >
                      <i className="icofont-cart me-1"></i> Thêm hàng
                    </button>
                    <Link to={`/shop/${product.id}`} className="btn btn-outline-dark btn-sm rounded-pill px-3">
                      Chi tiết
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )
      )}

      {/* ================= PREMIUM STYLES ================= */}
      <style>{`
        .product-card {
          border-radius: 16px;
          transition: all 0.3s ease;
          overflow: hidden;
        }

        .product-card:hover {
          transform: translateY(-8px);
          box-shadow: 0 15px 30px rgba(0,0,0,0.12) !important;
        }

        .product-card-thumb {
          aspect-ratio: 1 / 1;
          background: #f8f9fa;
        }

        .product-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 0.6s cubic-bezier(0.25, 0.46, 0.45, 0.94);
        }

        .product-card:hover .product-img {
          transform: scale(1.1);
        }

        .product-card-overlay {
          position: absolute;
          inset: 0;
          background: rgba(0,0,0,0.25);
          display: flex;
          align-items: center;
          justify-content: center;
          opacity: 0;
          transition: all 0.3s ease;
        }

        .product-card:hover .product-card-overlay {
          opacity: 1;
        }

        .action-buttons {
          display: flex;
          gap: 12px;
          transform: translateY(20px);
          transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
        }

        .product-card:hover .action-buttons {
          transform: translateY(0);
        }

        .btn-action {
          width: 42px;
          height: 42px;
          border-radius: 50%;
          background: #fff;
          color: #333;
          display: flex;
          align-items: center;
          justify-content: center;
          border: none;
          box-shadow: 0 4px 10px rgba(0,0,0,0.15);
          transition: all 0.2s ease;
          text-decoration: none;
        }

        .btn-action:hover {
          background: #ff6a00;
          color: #fff !important;
          transform: scale(1.1);
        }

        .btn-action i {
          font-size: 18px;
        }

        .product-badge {
          position: absolute;
          top: 12px;
          left: 12px;
          padding: 4px 10px;
          color: #fff;
          font-size: 11px;
          font-weight: 700;
          text-transform: uppercase;
          border-radius: 4px;
        }

        .product-title {
          font-size: 16px;
          font-weight: 600;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
          height: 40px;
        }

        /* List View Styles */
        .product-card-list {
          border-radius: 16px;
          transition: all 0.3s ease;
        }

        .product-card-list:hover {
          box-shadow: 0 10px 25px rgba(0,0,0,0.08) !important;
        }

        .product-list-thumb {
          aspect-ratio: 1 / 1;
          height: 100%;
        }

        @media (max-width: 576px) {
          .product-list-thumb {
            width: 100%;
          }
        }
      `}</style>
    </div>
  );
};

export default ProductCards;
