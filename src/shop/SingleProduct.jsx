import React, { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import PageHeader from '../components/PageHeader'
import { Swiper, SwiperSlide } from "swiper/react"
import "swiper/css"
import { Autoplay, Navigation } from "swiper/modules"
import ProductDisplay from './ProductDisplay'
import Review from './Review'
import PopularPost from './PopularPost'
import Tags from './Tags'

// FIRESTORE
import { doc, getDoc } from 'firebase/firestore'
import { db } from '../firebase/firebase.config'

const SingleProduct = () => {
  const { id } = useParams()
  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchFromFirestore = async () => {
      try {
        const docRef = doc(db, "products", id);
        const docSnap = await getDoc(docRef);
        
        if (docSnap.exists()) {
          setProduct({ id: docSnap.id, ...docSnap.data() });
        } else {
          setProduct(null);
        }
      } catch (err) {
        console.error("Lỗi lấy sản phẩm từ Firestore:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchFromFirestore();
  }, [id]);

  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-warning" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <p className="mt-3">Đang tải thông tin sản phẩm...</p>
      </div>
    );
  }

  // only filter if product exists
  const result = product ? [product] : []

  return (
    <div>
      <PageHeader title={'CHI TIẾT SẢN PHẨM'} curPage="Cửa hàng / Chi tiết" />
      <div className="shop-single padding-tb aside-bg">
        <div className="container">
          <div className="row justify-content-center">
            <div className="col-lg-8 col-12">
              <article>
                <div className="product-details">
                  <div className="row align-items-center">
                    <div className="col-md-6 col-12">
                      <div className="product-thumb">
                        <div className="swiper-container pro-single-top">
                          {result.length > 0 ? (
                            <Swiper 
                              spaceBetween={30}
                              slidesPerView={1}
                              loop={true}
                              autoplay={{
                                delay: 2500,  
                                disableOnInteraction: false,
                              }}
                              modules={[Autoplay, Navigation]}
                              navigation={{
                                prevEl: ".pro-single-prev",
                                nextEl: ".pro-single-next",
                              }}
                              className="mySwiper"
                            >
                              {result.map((item, i) => (
                                <SwiperSlide key={i}>
                                  <div className="single-thumb">
                                    <img src={item.img || item.image} alt={item.name || 'product'} />
                                  </div>                                   
                                </SwiperSlide>
                              ))}
                            </Swiper>
                          ) : (
                            <div className="single-thumb">
                              <img src="/src/assets/images/default.png" alt="No product" />
                            </div>
                          )}
                          
                          <div className="pro-single-prev">
                            <i className="icofont-rounded-right"></i>
                          </div>
                          <div className="pro-single-next">
                            <i className="icofont-rounded-left"></i>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="col-md-6 col-12">
                      <div className="post-content">
                        <div>
                          {
                            result.map(item => <ProductDisplay key={item.id} item={item} />)
                          }
                        </div>
                      </div>
                    </div>                   
                  </div>
                </div>
                
                <div className="review">
                  {/* Passing product to Review for real description */}
                  <Review product={product} />
                </div>
              </article>
            </div>

            {/* Right Side */}
            <div className="col-lg-4 col-12">
              <div className="ps-lg-4">
                <PopularPost />
                <Tags />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default SingleProduct;
