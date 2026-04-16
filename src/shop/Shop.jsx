import React, { useEffect, useState } from "react";
import PageHeader from "../components/PageHeader";
import ProductCards from "./ProductCards";
import Pagination from "./Pagination";
import Search from "./Search";
import ShopCategory from "./ShopCategory";
import PopularPost from "./PopularPost";
import Tags from "./Tags";
import AIShopRecommend from "../components/AIShopRecommend";
import AIChat from "../components/AIChat";



// JSON fallback
import Data from "../products.json";

// FIRESTORE
import { collection, getDocs } from "firebase/firestore";
import { db } from "../firebase/firebase.config";

const Shop = () => {
  const [gridList, setGridList] = useState(true);

  // data gốc
  const [allProducts, setAllProducts] = useState([]);

  // data hiển thị
  const [products, setProducts] = useState([]);

  const [currentPage, setCurrentPage] = useState(1);
  const [selectedCategory, setSelectedCategory] = useState("All");

  const productsPerPage = 12;

  /* ================= LOAD DATA ================= */
  useEffect(() => {
    const loadProducts = async () => {
      try {
        const snap = await getDocs(collection(db, "products"));
        const firestoreProducts = snap.docs
          .map((doc) => ({
            id: doc.id,
            ...doc.data(),
            source: "firebase",
          }))
          .filter((p) => p.status !== "inactive");

        const jsonProducts = Data.map((item) => ({
          ...item,
          source: "json",
          status: "active",
        }));

        const merged = [...firestoreProducts, ...jsonProducts];

        setAllProducts(merged);
        setProducts(merged);
      } catch (err) {
        console.error(err);
      }
    };

    loadProducts();
  }, []);

  /* ================= PAGINATION ================= */
  const indexOfLast = currentPage * productsPerPage;
  const indexOfFirst = indexOfLast - productsPerPage;
  const currentProducts = products.slice(indexOfFirst, indexOfLast);

  const paginate = (page) => setCurrentPage(page);

  /* ================= CATEGORY ================= */
  const categories = ["All", ...new Set(allProducts.map((p) => p.category))];

  const filterItem = (cat) => {
    setSelectedCategory(cat);
    setCurrentPage(1);

    if (cat === "All") {
      setProducts(allProducts);
    } else {
      setProducts(allProducts.filter((p) => p.category === cat));
    }
  };

  return (
    <div>
      <PageHeader title="Our Shop Page" curPage="Shop" />

      <div className="shop-page padding-tb">
        <div className="container">
          <div className="row justify-content-center">

            {/* LEFT */}
            <div className="col-lg-8 col-12">
              <article>
                <div className="shop-item d-flex justify-content-between">
                  <p>Showing {products.length} products</p>

                  <div
                    className={`product-view-mode ${
                      gridList ? "gridActive" : "listActive"
                    }`}
                  >
                    <button onClick={() => setGridList(true)}>
                      <i className="icofont-ghost" />
                    </button>
                    <button onClick={() => setGridList(false)}>
                      <i className="icofont-listine-dots" />
                    </button>
                  </div>
                </div>

                <ProductCards GridList={gridList} products={currentProducts} />

                <Pagination
                  productsPerPage={productsPerPage}
                  totalProducts={products.length}
                  paginate={paginate}
                  activePage={currentPage}
                />
              </article>
            </div>

            {/* RIGHT */}
            <div className="col-lg-4 col-12">
              <aside>
                <Search products={allProducts} />
                <ShopCategory
                  filterItem={filterItem}
                  menuItems={categories}
                  selectedCategory={selectedCategory}
                />

                {/* 🔥 AI GỢI Ý SẢN PHẨM */}
                <AIShopRecommend products={allProducts} />
                <AIChat products={allProducts} />

                <PopularPost />
                <Tags />
              </aside>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};

export default Shop;
