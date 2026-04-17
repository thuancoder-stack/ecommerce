import React, { useState } from 'react'
import Ratting from '../components/Ratting'

const reviewTitle = 'Thêm đánh giá'

const reviewList = [
  {
    imgUrl: '/src/assets/images/instructor/01.jpg',
    imgAlt: 'Client thumb',
    name: 'Ganelon Boileau',
    date: 'Đã đăng vào 10 Thg 6, 2025 lúc 6:57 am',
    desc: 'Sản phẩm tuyệt vời, chất lượng da rất tốt và giao hàng nhanh.',
  },
  {
    imgUrl: '/src/assets/images/instructor/02.jpg',
    imgAlt: 'Client thumb',
    name: 'Morgana Cailot',
    date: 'Đã đăng vào 10 Thg 6, 2025 lúc 6:57 am',
    desc: 'Giày đi rất êm chân, đúng như mô tả trên web. Sẽ ủng hộ shop tiếp.',
  },
]

const Review = ({ product }) => {
  const [reviewShow, setReviewShow] = useState(false) // Default to description

  return (
    <>
      <ul className={`review-nav lab-ul ${reviewShow ? 'RevActive' : 'DescActive'}`}>
        <li className="desc" onClick={() => setReviewShow(false)}>
          Mô tả sản phẩm
        </li>
        <li className="rev" onClick={() => setReviewShow(true)}>
          Đánh giá ({reviewList.length})
        </li>
      </ul>
      
      <div className={`review-content ${reviewShow ? "review-content-show": "description-show"}`}>
         {/* Reviews Content */}
         <div className="review-showing">
          <ul className='content lab-ul'> 
            {
              reviewList.map((review, i) => (
                <li key={i} >
                  <div className='post-thumb'>
                    <img src={review.imgUrl} alt="" />
                  </div>
                  <div className='post-content'>
                    <div className="entry-meta">
                       <div className="posted-on">
                        <a href="#!">{review.name}</a>
                        <p>{review.date}</p>
                       </div>
                    </div>
                    <div className="entry-content">
                      <p>{review.desc}</p>
                    </div>
                  </div>
                </li>
              ))
            }
          </ul>

          <div className="client-review">
            <div className="review-form">
            <div className="review-title">
              <h5>{reviewTitle}</h5>
            </div>

            <form action="#" className="row">
              <div className='col-md-4 col-12'>
                <input type="text" name='name' id='name' placeholder='Họ và tên *' />
              </div>

              <div className='col-md-4 col-12'>
                <input type="email" name='email' id='email' placeholder='Email *' />
              </div>

              <div className='col-md-4 col-12'>
                <div className="rating">
                <span className='me-2'>Đánh giá của bạn: </span>
                <Ratting />
                </div>
              </div>

              <div className="col-md-12 col-12">
                <textarea name="message" id="message" rows="8" placeholder='Nhập nội dung đánh giá của bạn tại đây *'></textarea>
             </div>
              
              <div className="col-12">
                <button type="submit" className="default-button">
                  <span>Gửi đánh giá</span>
                </button>
              </div>
            </form>
          </div>
          </div>
         </div>

         {/* Description Content */}
         <div className="description">
            <div className="description-content" style={{ whiteSpace: 'pre-line', lineHeight: '1.8', color: '#555' }}>
              {product?.description || "Sản phẩm này hiện tại chưa có mô tả chi tiết từ người bán."}
            </div>
            
            <div className="post-item mt-5 text-center">
              <div className="post-thumb mb-4">
                <img 
                  src={product?.img || product?.image || "/src/assets/images/default.png"} 
                  alt={product?.name} 
                  className="img-fluid rounded shadow-sm"
                  style={{ maxWidth: '600px', width: '100%', objectFit: 'cover' }}
                />
              </div>
              <div className="post-content text-start">
                  <h6 className="fw-bold mb-3">Thông tin bổ sung:</h6>
                  <ul className='lab-ul'>
                      <li className="mb-2"><i className="icofont-check-circled text-success me-2"></i> Cam kết hàng chính hãng 100%</li>
                      <li className="mb-2"><i className="icofont-check-circled text-success me-2"></i> Đổi trả dễ dàng trong vòng 7 ngày</li>
                      <li className="mb-2"><i className="icofont-check-circled text-success me-2"></i> Bảo hành chính hãng theo tiêu chuẩn nhà sản xuất</li>
                      <li className="mb-2"><i className="icofont-check-circled text-success me-2"></i> Giao hàng hỏa tốc trong khu vực nội thành</li>
                  </ul>
              </div>
            </div>
         </div>
      </div>
    </>
  )
}

export default Review