import React from 'react'
import { useParams } from 'react-router-dom'
import PageHeader from '../components/PageHeader'
import { Swiper, SwiperSlide } from "swiper/react"
import "swiper/css"
import { Autoplay, Navigation } from "swiper/modules"
import productsData from "../products.json"
import ProductDisplay from './ProductDisplay'
import Review from './Review'
import PopularPost from './PopularPost'
import Tags from './Tags'
const SingleProduct = () => {
  const { id } = useParams()
  const products = productsData || []

  // find product FIRST (before using it)
  const product = products.find(p => String(p.id) === String(id) || p.id === Number(id))
  
  // only filter if product exists
  const result = product ? [product] : []

  return (
    <div>
      <PageHeader title={'OUR SHOP SINGLE'} curPage="Shop / Single Product" />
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
                  <Review/>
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
  )
}

export default SingleProduct
