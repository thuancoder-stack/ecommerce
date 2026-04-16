import React, { useState, useContext } from "react";
import { Link } from "react-router-dom";
import { CartContext } from "../contexts/CartContext";

const desc =
  "Lorem ipsum dolor sit amet consectetur adipisicing elit. Quisquam, quod.";

const ProductDisplay = ({ item }) => {
  const { addToCart } = useContext(CartContext);

  const { id, name, price, seller, ratingsCount } = item;

  const [preQuantity, setPreQuantity] = useState(1);
  const [coupon, setCoupon] = useState("");
  const [size, setSize] = useState("Select Size");
  const [color, setColor] = useState("Select Color");

  const handleDecrease = () => {
    if (preQuantity > 1) setPreQuantity(preQuantity - 1);
  };

  const handleIncrease = () => {
    setPreQuantity(preQuantity + 1);
  };

  // ===== ADD TO CART (KHÔNG ALERT) =====
  const handleSubmit = (e) => {
    e.preventDefault();

    addToCart({
      id,
      name,
      price,
      seller,
      size,
      color,
      quantity: preQuantity,
      coupon,
    });

    // reset nhẹ (UX đẹp)
    setPreQuantity(1);
    setSize("Select Size");
    setColor("Select Color");
    setCoupon("");
  };

  return (
    <div>
      <h4>{name}</h4>

      <p className="rating">
        <i className="icofont-star"></i>
        <i className="icofont-star"></i>
        <i className="icofont-star"></i>
        <i className="icofont-star"></i>
        <i className="icofont-star"></i>
        <span> ({ratingsCount} Reviews)</span>
      </p>

      <h4>${price}</h4>
      <h6>{seller}</h6>
      <p>{desc}</p>

      <form onSubmit={handleSubmit}>
        {/* SIZE */}
        <div className="select-product size">
          <select value={size} onChange={(e) => setSize(e.target.value)}>
            <option>Select Size</option>
            <option value="SM">SM</option>
            <option value="MD">MD</option>
            <option value="LG">LG</option>
            <option value="XL">XL</option>
            <option value="XXL">XXL</option>
          </select>
          <i className="icofont-rounded-down"></i>
        </div>

        {/* COLOR */}
        <div className="select-product color">
          <select value={color} onChange={(e) => setColor(e.target.value)}>
            <option>Select Color</option>
            <option value="Pink">Pink</option>
            <option value="Ash">Ash</option>
            <option value="Red">Red</option>
            <option value="White">White</option>
            <option value="Blue">Blue</option>
            <option value="Black">Black</option>
          </select>
          <i className="icofont-rounded-down"></i>
        </div>

        {/* QUANTITY */}
        <div className="cart-plus-minus">
          <div className="dec qtybutton" onClick={handleDecrease}>-</div>
          <input
            className="cart-plus-minus-box"
            type="text"
            value={preQuantity}
            readOnly
          />
          <div className="inc qtybutton" onClick={handleIncrease}>+</div>
        </div>

        {/* DISCOUNT */}
        <div className="discount-code mb-2">
          <input
            type="text"
            placeholder="Enter Discount Code"
            value={coupon}
            onChange={(e) => setCoupon(e.target.value)}
          />
        </div>

        {/* BUTTONS */}
        <button className="lab-btn" type="submit">
          <span>Add to Cart</span>
        </button>

        <Link to="/cart-page" className="lab-btn bg-primary">
          <span>Check Out</span>
        </Link>
      </form>
    </div>
  );
};

export default ProductDisplay;
