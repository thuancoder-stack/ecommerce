import React, { useState, useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { CartContext } from "../contexts/CartContext";
import { formatVND } from "../utils/currency";

const desc =
  "Lorem ipsum dolor sit amet consectetur adipisicing elit. Quisquam, quod.";

const ProductDisplay = ({ item }) => {
  const { addToCart } = useContext(CartContext);

  const { id, name, price, seller, ratingsCount, description, stock = 0, sizes = [], colors = [] } = item;

  const [preQuantity, setPreQuantity] = useState(1);
  const [coupon, setCoupon] = useState("");
  const [size, setSize] = useState("");
  const [color, setColor] = useState("");

  const isOutOfStock = stock <= 0;

  const handleDecrease = () => {
    if (preQuantity > 1) setPreQuantity(preQuantity - 1);
  };

  const handleIncrease = () => {
    if (preQuantity < stock) setPreQuantity(preQuantity + 1);
  };

  const navigate = useNavigate();

  // ===== ADD TO CART =====
  const handleAction = (e, isBuyNow) => {
    e.preventDefault();

    if (sizes.length > 0 && !size) {
      alert("Vui lòng chọn kích cỡ!");
      return;
    }

    if (colors.length > 0 && !color) {
      alert("Vui lòng chọn màu sắc!");
      return;
    }

    addToCart({
      id: id || "unknown-id",
      name: name || "Chưa có tên",
      price: price || 0,
      seller: seller || "Đang cập nhật",
      img: item.img || item.image || "/src/assets/images/default.png",
      size: size || "N/A",
      color: color || "N/A",
      quantity: preQuantity,
      coupon: coupon || "",
    });

    if (isBuyNow) {
      navigate("/cart-page");
    } else {
      alert("✅ Đã thêm vào giỏ hàng thành công!");
      // reset nhẹ (UX đẹp)
      setPreQuantity(1);
      setSize("");
      setColor("");
      setCoupon("");
    }
  };

  return (
    <div className="product-display-modern">
      <h3 className="fw-bold mb-2">{name}</h3>

      <div className="d-flex align-items-center mb-3">
        <p className="rating mb-0 text-warning me-3">
          <i className="icofont-star"></i>
          <i className="icofont-star"></i>
          <i className="icofont-star"></i>
          <i className="icofont-star"></i>
          <i className="icofont-star"></i>
        </p>
        <span className="text-muted">({ratingsCount || 0} Đánh giá)</span>
      </div>

      <h4 className="text-danger fw-bold mb-3">{formatVND(Number(price))}</h4>
      <p className="mb-2"><strong>Thương hiệu:</strong> {seller || "Đang cập nhật"}</p>

      <div className="mb-4 mt-3">
        {isOutOfStock ? (
          <span className="badge bg-danger fs-6 py-2 px-3">Hết hàng</span>
        ) : (
          <span className="badge bg-success fs-6 py-2 px-3">Kho hàng: {stock} có sẵn</span>
        )}
      </div>

      <form>
        {/* SIZE PILLS */}
        {sizes.length > 0 && (
          <div className="mb-4">
            <h6 className="fw-bold mb-2">Kích cỡ</h6>
            <div className="d-flex flex-wrap gap-2">
              {sizes.map((s) => (
                <button
                  key={s}
                  type="button"
                  className={`btn ${size === s ? 'btn-dark' : 'btn-outline-dark'}`}
                  style={{ minWidth: "60px", borderRadius: "8px" }}
                  onClick={() => setSize(s)}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* COLOR PILLS */}
        {colors.length > 0 && (
          <div className="mb-4">
            <h6 className="fw-bold mb-2">Màu sắc</h6>
            <div className="d-flex flex-wrap gap-2">
              {colors.map((c) => (
                <button
                  key={c}
                  type="button"
                  className={`btn ${color === c ? 'btn-dark' : 'btn-outline-dark'}`}
                  style={{ minWidth: "80px", borderRadius: "8px" }}
                  onClick={() => setColor(c)}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="d-flex align-items-center flex-wrap gap-3 mb-4">
          {/* QUANTITY */}
          <div className="d-flex align-items-center" style={{ width: "120px", border: "1px solid #ddd", borderRadius: "8px", overflow: "hidden" }}>
            <div className="px-3 py-2 text-center" style={{ cursor: "pointer", background: "#f8f9fa", flex: 1, userSelect: "none" }} onClick={handleDecrease}>-</div>
            <input
              className="text-center border-0 m-0 p-0"
              type="text"
              value={preQuantity}
              readOnly
              style={{ width: "40px", height: "100%", outline: "none", fontWeight: "bold", color: "#000", backgroundColor: "transparent" }}
            />
            <div className="px-3 py-2 text-center" style={{ cursor: "pointer", background: "#f8f9fa", flex: 1, userSelect: "none" }} onClick={handleIncrease}>+</div>
          </div>

          {/* DISCOUNT */}
          <div className="discount-code flex-grow-1">
            <input
              type="text"
              className="form-control"
              placeholder="Nhập mã giảm giá"
              value={coupon}
              onChange={(e) => setCoupon(e.target.value)}
              style={{ borderRadius: "8px", padding: "10px 15px" }}
            />
          </div>
        </div>

        {/* BUTTONS */}
        <div className="d-flex gap-3 mb-4">
          <button 
            className="btn btn-warning flex-grow-1 py-3 fw-bold text-white shadow-sm" 
            style={{ borderRadius: "10px" }}
            type="button"
            disabled={isOutOfStock}
            onClick={(e) => handleAction(e, false)}
          >
            {isOutOfStock ? "ĐÃ HẾT HÀNG" : "THÊM VÀO GIỎ HÀNG"}
          </button>

          <button 
            type="button"
            onClick={(e) => handleAction(e, true)}
            className={`btn btn-dark flex-grow-1 py-3 fw-bold shadow-sm ${isOutOfStock ? 'disabled' : ''}`}
            style={{ borderRadius: "10px" }}
            disabled={isOutOfStock}
          >
            MUA NGAY
          </button>
        </div>
      </form>
    </div>
  );
};

export default ProductDisplay;
