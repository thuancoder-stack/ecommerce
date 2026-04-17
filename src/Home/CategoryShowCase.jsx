import React, { useState, useEffect } from 'react'
import Ratting from '../components/Ratting';
import { Link } from "react-router-dom";
import { formatVND } from '../utils/currency';

const title = "Sản phẩm của chúng tôi";

const CategoryShowCase = ({ products = [] }) => {
    const [items, setItem] = useState([]);
    const [selectedCategory, setSelectedCategory] = useState("Tất cả");

    useEffect(() => {
        // Fallback to avoid empty screen if products not loaded yet
        if (products.length > 0) {
            setItem(products);
        }
    }, [products]);

    const filterItem = (cateItem) => {
        setSelectedCategory(cateItem);
        if (cateItem === "Tất cả") {
            setItem(products);
        } else {
            const updatedItems = products.filter((curElem) => {
                return (curElem.category || curElem.cate) === cateItem;
            });
            setItem(updatedItems);
        }
    };

    return (
        <div className='course-section style-3 padding-tb'>
            <div className="course-shape one"><img src="/src/assets/images/shape-img/icon/01.png" alt="" /></div>
            <div className="course-shape two"><img src="/src/assets/images/shape-img/icon/02.png" alt="" /></div>
            <div className="container">
                <div className="section-header ">
                    <h2 className="title">{title}</h2>
                    <div className="course-filter-group">
                        <ul className="lab-ul">
                            <li className={selectedCategory === "Tất cả" ? "active" : ""} onClick={() => filterItem("Tất cả")}>Tất cả</li>
                            <li className={selectedCategory === "Sneaker nam" ? "active" : ""} onClick={() => filterItem("Sneaker nam")}>Giày Sneaker</li>
                            <li className={selectedCategory === "Quần nam" ? "active" : ""} onClick={() => filterItem("Quần nam")}>Quần nam</li>
                            <li className={selectedCategory === "Túi xách" ? "active" : ""} onClick={() => filterItem("Túi xách")}>Túi xách</li>
                            <li className={selectedCategory === "Áo thun nam" ? "active" : ""} onClick={() => filterItem("Áo thun nam")}>Áo nam</li>
                        </ul>
                    </div>
                </div>

                <div className="section-wrapper">
                    <div className="row g-4 justify-content-center row-cols-xl-4 row-cols-lg-3 row-cols-md-2 row-cols-1">
                        {items.slice(0, 8).map((product) => (
                            <div key={product.id} className='col'>
                                <div className="course-item style-4 mb-5">
                                    <div className='course-inner'>
                                        <div className='course-thumb'>
                                            <Link to={`/shop/${product.id}`}>
                                                <img 
                                                    src={product.img || product.imgUrl} 
                                                    alt={product.name || product.title} 
                                                    style={{ height: '240px', objectFit: 'cover', width: '100%', borderRadius: '15px' }}
                                                />
                                            </Link>
                                            <div className='course-category'>
                                                <div className='course-cate'>
                                                    <a href="#">{product.category || product.cate}</a>
                                                </div>
                                                <div className='course-review'>
                                                    <Ratting />
                                                </div>
                                            </div>
                                        </div>
                                        <div className='course-content'>
                                            <Link to={`/shop/${product.id}`}>
                                                <h6>{product.name || product.title}</h6>
                                            </Link>
                                            <div className='course-footer'>
                                                <div className='course-author'>
                                                    <Link to="/" className="ca-name">{product.seller || product.brand}</Link>
                                                </div>
                                                <div className='course-price fw-bold text-warning'>
                                                    {formatVND(Number(product.price))}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                    {items.length === 0 && (
                        <div className="text-center py-5">
                            <p className="text-muted">Đang tải sản phẩm hoặc không có sản phẩm nào...</p>
                        </div>
                    )}
                </div>
            </div>
            
            <style>{`
                .course-filter-group ul li { cursor: pointer; transition: all 0.3s; padding: 5px 15px; border-radius: 20px; }
                .course-filter-group ul li.active { background: #ffcc00; color: #000; font-weight: 700; }
                .course-thumb img { transition: transform 0.5s; }
                .course-item:hover .course-thumb img { transform: scale(1.05); }
            `}</style>
        </div>
    );
};

export default CategoryShowCase
