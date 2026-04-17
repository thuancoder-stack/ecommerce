import React, { useContext, useEffect, useState, useMemo } from "react";
import PageHeader from "../components/PageHeader";
import { Link } from "react-router-dom";
import delImgUrl from "../assets/images/shop/del.png";
import CheckOutPage from "./CheckOutPage";
import { CartContext } from "../contexts/CartContext";
import { AuthContext } from "../contexts/AuthProvider";

// FIREBASE & UTILS
import { db } from "../firebase/firebase.config";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { COUNTRY_CODES, COUNTRIES } from "../utils/shippingData";
import { formatVND } from "../utils/currency";

const CartPage = () => {
  const { user } = useContext(AuthContext);
  const cartCtx = useContext(CartContext) || {};
  const { cartItems = [], loadingCart = false, removeFromCart = () => {}, updateQuantity = () => {} } = cartCtx;

  // 🔥 STATE
  const [country, setCountry] = useState("Vietnam");
  const [countryCode, setCountryCode] = useState("+84");
  const [phone, setPhone] = useState("");
  const [province, setProvince] = useState("");
  const [district, setDistrict] = useState("");
  const [detailedAddress, setDetailedAddress] = useState("");
  const [shippingFee, setShippingFee] = useState(0);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});
  const [isDataSaved, setIsDataSaved] = useState(false); // Track if latest changes are saved

  // 📍 ADDRESS API STATE
  const [pData, setPData] = useState([]); // All provinces from API
  const [pSearch, setPSearch] = useState("");
  const [showPList, setShowPList] = useState(false);

  /* ================= FETCH PROVINCES API ================= */
  useEffect(() => {
    fetch("https://provinces.open-api.vn/api/?depth=2")
      .then(res => res.json())
      .then(data => setPData(data))
      .catch(err => console.error("Province API Error:", err));
  }, []);

  const filteredProvinces = useMemo(() => {
    if (!pSearch) return pData.slice(0, 20);
    return pData.filter(p => p.name.toLowerCase().includes(pSearch.toLowerCase())).slice(0, 10);
  }, [pSearch, pData]);

  /* ================= CALCULATE SHIPPING FEE (CHEAP) ================= */
  useEffect(() => {
    if (country !== "Vietnam") {
      setShippingFee(250000); // Int (~10$) cheap
      return;
    }

    if (!province) {
      setShippingFee(0);
      return;
    }

    // Logic Phí Ship theo 3 miền Bắc - Trung - Nam
    const north = ["Hà Nội", "Hải Phòng", "Bắc Ninh", "Hà Nam", "Hải Dương", "Hưng Yên", "Nam Định", "Ninh Bình", "Thái Bình", "Vĩnh Phúc", "Hà Giang", "Cao Bằng", "Bắc Kạn", "Lạng Sơn", "Tuyên Quang", "Thái Nguyên", "Phú Thọ", "Bắc Giang", "Quảng Ninh", "Lai Châu", "Điện Biên", "Sơn La", "Hòa Bình", "Yên Bái", "Lào Cai"];
    const central = ["Thanh Hóa", "Nghệ An", "Hà Tĩnh", "Quảng Bình", "Quảng Trị", "Thừa Thiên Huế", "Đà Nẵng", "Quảng Nam", "Quảng Ngãi", "Bình Định", "Phú Yên", "Khánh Hòa", "Ninh Thuận", "Bình Thuận", "Kon Tum", "Gia Lai", "Đắk Lắk", "Đắk Nông", "Lâm Đồng"];

    // Loại bỏ tiền tố "Thành phố " hoặc "Tỉnh " để kiểm tra chính xác hơn
    const p = province.replace("Thành phố ", "").replace("Tỉnh ", "").trim();

    if (north.some(n => p.includes(n))) {
        setShippingFee(25000); // Miền Bắc
    } else if (central.some(c => p.includes(c))) {
        setShippingFee(30000); // Miền Trung
    } else {
        setShippingFee(35000); // Miền Nam (Các tỉnh còn lại bao gồm TP.HCM, Cần Thơ, Miền Tây, Đông Nam Bộ...)
    }
  }, [country, province]);

  /* ================= LOAD INFOSHIP ================= */
  useEffect(() => {
    if (!user?.uid) return;
    const loadInfoShip = async () => {
      try {
        const ref = doc(db, "checkouts", user.uid);
        const snap = await getDoc(ref);
        if (snap.exists()) {
          const data = snap.data();
          setCountry(data.country || "Vietnam");
          setCountryCode(data.countryCode || "+84");
          setPhone(data.phone || "");
          setProvince(data.province || "");
          setPSearch(data.province || "");
          setDistrict(data.district || "");
          setDetailedAddress(data.detailedAddress || data.address || "");
        }
      } catch (e) {
        console.error("Load infoship error:", e);
      }
    };
    loadInfoShip();
  }, [user]);

  /* ================= SAVE INFOSHIP ================= */
  const validate = () => {
    const newErrors = {};
    const phoneRegex = /^[0-9]{10}$/;
    
    if (!phone) newErrors.phone = "Vui lòng nhập số điện thoại";
    else if (!phoneRegex.test(phone)) newErrors.phone = "Số điện thoại phải bao gồm 10 chữ số";
    
    if (country === "Vietnam") {
      if (!province) newErrors.province = "Vui lòng chọn Tỉnh/Thành";
      if (!district) newErrors.district = "Vui lòng chọn Quận/Huyện";
    }
    
    if (!detailedAddress) newErrors.address = "Vui lòng nhập địa chỉ cụ thể";
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleUpdateAddress = async () => {
    if (!user) return alert("Please login first!");
    if (!validate()) return;

    try {
      setSaving(true);
      await setDoc(
        doc(db, "checkouts", user.uid),
        {
          userId: user.uid,
          email: user.email,
          country,
          countryCode,
          phone,
          province,
          district,
          detailedAddress,
          shippingFee,
          address: `${detailedAddress}${district ? `, ${district}` : ""}${province ? `, ${province}` : ""}, ${country}`,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
      setIsDataSaved(true);
      alert("✅ Đã cập nhật thông tin giao hàng!");
    } catch (err) {
      console.error(err);
      alert("Cập nhật thất bại!");
    } finally {
      setSaving(false);
    }
  };

  const calculateTotalPrice = (item) => (item?.price || 0) * (item?.quantity || 0);
  const cartSubtotal = cartItems.reduce((sum, item) => sum + calculateTotalPrice(item), 0);
  const grandTotal = cartSubtotal + shippingFee;

  if (loadingCart) return <div><PageHeader title="Cart" curPage="Cart" /><div className="text-center py-5">Loading...</div></div>;
  if (!cartItems.length) return <div><PageHeader title="Cart" curPage="Cart" /><div className="text-center py-5">Empty. <Link to="/shop">Shop Now</Link></div></div>;

  return (
    <div className="cart-page-modern">
      <PageHeader title="Shopping Cart" curPage="Cart" />

      <div className="shop-cart padding-tb">
        <div className="container">
          <div className="section-wrapper">
            
            {/* ================= CART TABLE (REDESIGNED) ================= */}
            <div className="cart-container mb-5">
              <div className="cart-header orange-bg">
                <div className="col-product">Product</div>
                <div className="col-price">Price</div>
                <div className="col-qty">Quantity</div>
                <div className="col-total">Total</div>
                <div className="col-edit">Edit</div>
              </div>

              <div className="cart-items">
                {cartItems.map((item) => {
                  const targetId = item.cartItemId || item.id;
                  return (
                  <div key={targetId} className="cart-row">
                    <div className="col-product item-info">
                      <div className="p-thumb">
                        <img src={item.img} alt={item.name} />
                      </div>
                      <div className="p-name">
                        <Link to="/shop">{item.name}</Link>
                        <div className="text-muted small mt-1">
                          {item.size !== "N/A" && <span className="me-2">Kích cỡ: <b>{item.size}</b></span>}
                          {item.color !== "N/A" && <span>Màu: <b>{item.color}</b></span>}
                        </div>
                      </div>
                    </div>

                    <div className="col-price text-muted">{formatVND(item.price)}</div>

                    <div className="col-qty">
                      <div className="modern-qty">
                        <button className="qty-btn" onClick={() => {
                          if (item.quantity === 1) {
                            removeFromCart(targetId);
                          } else {
                            updateQuantity(targetId, item.quantity - 1);
                          }
                        }}>-</button>
                        <input readOnly value={item.quantity} />
                        <button className="qty-btn" onClick={() => updateQuantity(targetId, item.quantity + 1)}>+</button>
                      </div>
                    </div>

                    <div className="col-total fw-bold">{formatVND(calculateTotalPrice(item))}</div>

                    <div className="col-edit">
                      <button className="del-btn" onClick={() => removeFromCart(targetId)}>
                        <img src={delImgUrl} alt="delete" />
                      </button>
                    </div>
                  </div>
                )})}
              </div>
            </div>

            <div className="row g-5">
              {/* 🚚 SHIPPING SECTION */}
              <div className="col-lg-6">
                <div className="shipping-card">
                  <div className="card-header">
                    <h4>Calculate Shipping</h4>
                  </div>

                  <div className="card-body">
                    <select className="m-input mb-3" value={country} onChange={(e) => {
                      setCountry(e.target.value);
                      setProvince(""); setDistrict(""); setPSearch("");
                    }}>
                      {COUNTRIES.map(c => <option key={c.code} value={c.name}>{c.flag} {c.name}</option>)}
                    </select>

                    <div className="phone-group mb-3">
                       <select value={countryCode} onChange={(e) => setCountryCode(e.target.value)}>
                         {COUNTRY_CODES.map(c => <option key={c.code} value={c.code}>{c.code}</option>)}
                       </select>
                       <input 
                         placeholder="Phone Number (10 digits)" 
                         value={phone} 
                         onChange={(e) => {
                           setPhone(e.target.value.replace(/\D/g, '').slice(0, 10));
                           setIsDataSaved(false);
                         }} 
                       />
                    </div>
                    {errors.phone && <small className="text-danger">{errors.phone}</small>}

                    {country === "Vietnam" && (
                      <>
                        <div className="position-relative mb-3 mt-3">
                          <input 
                             placeholder="Search Province (VD: Hà Nội...)" 
                             className={`m-input ${errors.province ? 'border-danger' : ''}`}
                             value={pSearch} 
                             onFocus={() => setShowPList(true)}
                             onChange={(e) => { setPSearch(e.target.value); setShowPList(true); setIsDataSaved(false); }}
                          />
                          {showPList && (
                            <div className="dropdown-list">
                              {filteredProvinces.map(p => (
                                <div key={p.code} className="list-item" onClick={() => {
                                  setProvince(p.name);
                                  setPSearch(p.name);
                                  setDistrict("");
                                  setShowPList(false);
                                  setIsDataSaved(false);
                                }}>{p.name}</div>
                              ))}
                            </div>
                          )}
                          {errors.province && <small className="text-danger">{errors.province}</small>}
                        </div>
                        <select 
                          className={`m-input mb-3 ${errors.district ? 'border-danger' : ''}`}
                          value={district} 
                          onChange={(e) => { setDistrict(e.target.value); setIsDataSaved(false); }} 
                          disabled={!province}
                        >
                          <option value="">Select District</option>
                          {pData.find(p => p.name === province)?.districts.map(d => (
                            <option key={d.code} value={d.name}>{d.name}</option>
                          ))}
                        </select>
                        {errors.district && <div className="mb-3"><small className="text-danger">{errors.district}</small></div>}
                      </>
                    )}

                    <input 
                      className={`m-input ${errors.address ? 'border-danger' : ''}`}
                      placeholder="Shipping Address" 
                      value={detailedAddress} 
                      onChange={(e) => { setDetailedAddress(e.target.value); setIsDataSaved(false); }} 
                    />
                    {errors.address && <small className="text-danger">{errors.address}</small>}

                    <button className="m-btn orange-btn mt-3 w-100" onClick={handleUpdateAddress} disabled={saving}>
                      {saving ? "Saving..." : "Update Address"}
                    </button>
                  </div>
                </div>
              </div>

              {/* 💰 SUMMARY SECTION */}
              <div className="col-lg-6">
                <div className="totals-card">
                  <h3>Cart Totals</h3>
                  <ul className="lab-ul">
                    <li>
                      <span>Cart Subtotal</span>
                      <p>{formatVND(cartSubtotal)}</p>
                    </li>
                    <li>
                      <span>Shipping</span>
                      <p>{shippingFee > 0 ? formatVND(shippingFee) : "Free Shipping"}</p>
                    </li>
                    <li>
                      <span>Total</span>
                      <p className="orange-text">{formatVND(grandTotal)}</p>
                    </li>
                  </ul>
                  <div className="text-center mt-3">
                    {isDataSaved ? (
                      <CheckOutPage cartItems={cartItems} cartTotal={grandTotal} />
                    ) : (
                      <div className="alert alert-warning py-2 small">
                        Vui lòng nhập & <b>Xác nhận địa chỉ</b> trước khi thanh toán
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>

      <style>{`
        .orange-bg { background: #ff6a00 !important; color: #fff !important; }
        .text-danger { color: #dc3545; font-size: 12px; }
        .border-danger { border-color: #dc3545 !important; }

        .cart-container { background: #fff; border-radius: 12px; overflow: hidden; box-shadow: 0 10px 30px rgba(0,0,0,0.05); }
        .cart-header { display: flex; padding: 18px 25px; font-weight: 700; text-transform: uppercase; font-size: 14px; letter-spacing: 0.5px; }
        .cart-row { display: flex; align-items: center; padding: 20px 25px; border-bottom: 1px solid #f1f1f1; transition: background 0.2s; }
        .cart-row:hover { background: #fafafa; }
        
        /* Column Widths */
        .col-product { flex: 2; }
        .col-price, .col-qty, .col-total { flex: 1; text-align: center; }
        .col-edit { width: 80px; text-align: center; }

        /* Item Info */
        .item-info { display: flex; align-items: center; gap: 20px; text-align: left; }
        .p-thumb img { width: 80px; height: 80px; object-fit: cover; border-radius: 10px; border: 1px solid #eee; }
        .p-name a { color: #1a1a1a; font-weight: 700; text-decoration: none; font-size: 16px; }
        .p-name a:hover { color: #ff6a00; }

        /* Qty Controls */
        .modern-qty { display: inline-flex; align-items: center; border: 1px solid #ddd; border-radius: 6px; overflow: hidden; }
        .qty-btn { border: none; background: #f8f9fa; padding: 6px 14px; cursor: pointer; font-weight: bold; transition: 0.2s; }
        .qty-btn:hover { background: #eee; }
        .modern-qty input { width: 45px; text-align: center; border: none; font-weight: 700; font-size: 15px; outline: none; }

        /* Action Buttons */
        .del-btn { background: #fff5f5; border: 1px solid #ffe3e3; padding: 8px; border-radius: 8px; cursor: pointer; transition: 0.2s; }
        .del-btn img { width: 18px; opacity: 0.7; }
        .del-btn:hover { background: #fff0f0; transform: scale(1.1); }
        .del-btn:hover img { opacity: 1; }

        /* Right Panel */
        .shipping-card, .totals-card { background: #fff; border: 1px solid #e2e8f0; border-radius: 16px; padding: 30px; height: 100%; }
        .totals-card { border: 2px solid #000; }
        .totals-card h3 { font-weight: 800; border-bottom: 2px solid #f1f1f1; padding-bottom: 15px; margin-bottom: 20px; }
        .totals-card ul li { display: flex; justify-content: space-between; padding: 12px 0; border-bottom: 1px solid #f8f8f8; font-weight: 600; color: #64748b; }
        .totals-card .orange-text { color: #ff6a00; font-size: 24px; font-weight: 900; }

        .m-input { width: 100%; padding: 12px 16px; border: 1px solid #cbd5e1; border-radius: 10px; outline: none; transition: 0.3s; }
        .m-input:focus { border-color: #ff6a00; box-shadow: 0 0 0 3px rgba(255,106,0,0.1); }
        .phone-group { display: flex; border: 1px solid #cbd5e1; border-radius: 10px; overflow: hidden; }
        .phone-group select { border: none; background: #f1f5f9; padding: 0 10px; border-right: 1px solid #cbd5e1; outline: none; font-weight: 600; }
        .phone-group input { border: none; flex-grow: 1; padding: 12px; outline: none; }

        .dropdown-list { position: absolute; top: 100%; left: 0; width: 100%; background: #fff; border: 1px solid #ddd; border-radius: 8px; z-index: 1000; max-height: 250px; overflow-y: auto; box-shadow: 0 10px 30px rgba(0,0,0,0.1); }
        .list-item { padding: 12px 15px; cursor: pointer; transition: 0.2s; }
        .list-item:hover { background: #fff7ed; color: #ff6a00; font-weight: 600; }

        .orange-btn { background: #ff6a00; color: #fff; border: none; padding: 16px; border-radius: 12px; font-weight: 700; cursor: pointer; transition: 0.3s; width: 100%; }
        .orange-btn:hover { background: #e65f00; transform: translateY(-2px); box-shadow: 0 5px 15px rgba(255,106,0,0.3); }
        .orange-btn:disabled { background: #cbd5e1; cursor: not-allowed; transform: none; box-shadow: none; }

        .ai-rotate { animation: spin 1s linear infinite; display: inline-block; }
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
};

export default CartPage;
