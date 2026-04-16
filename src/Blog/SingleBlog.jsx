import React from "react";
import blogList from "../utils/blogdata";
import { useParams } from "react-router-dom";
import PageHeader from "../components/PageHeader";

const socialList = [
  { link: "#", iconName: "icofont-facebook", className: "facebook" },
  { link: "#", iconName: "icofont-twitter", className: "twitter" },
  { link: "#", iconName: "icofont-linkedin", className: "linkedin" },
  { link: "#", iconName: "icofont-instagram", className: "instagram" },
  { link: "#", iconName: "icofont-pinterest", className: "pinterest" },
];

const comments = [
  {
    img: "/src/assets/images/blog/author.jpg",
    name: "Mark Juker",
    time: "June 12, 2022 at 07:30 pm",
    text: "Excellent article! Very helpful and informative content.",
  },
  {
    img: "/src/assets/images/blog/author.jpg",
    name: "Cristina Roma",
    time: "June 10, 2022 at 03:01 pm",
    text: "Thanks for sharing your knowledge. Very interesting post!",
  },
];

const SingleBlog = () => {
  const { id } = useParams();
  const item = blogList.find((b) => b.id === Number(id));

  if (!item) {
    return (
      <div className="container text-center mt-5">
        <h2>❌ Blog không tồn tại</h2>
      </div>
    );
  }

  return (
    <div>
      <PageHeader title="Single Blog Page" curPage="Blog / Blog Details" />

      <div className="blog-section blog-single padding-tb section-bg">
        <div className="container">
          <div className="row justify-content-center">

            {/* LEFT SIDE */}
            <div className="col-lg-8">
              <div className="single-blog-card">

                {/* Title */}
                <h2 className="blog-title mb-3">{item.title}</h2>

                {/* Meta */}
                <ul className="lab-ul blog-meta d-flex mb-4">
                  <li className="me-4">
                    <i className="icofont-calendar"></i> {item.date}
                  </li>
                  <li className="me-4">
                    <i className="icofont-ui-user"></i> {item.author}
                  </li>
                  <li>
                    <i className="icofont-speech-comments"></i> 09 Comments
                  </li>
                </ul>

                {/* Main image */}
                <img src={item.img} className="w-100 rounded mb-4" />

                {/* Paragraph */}
                <p>{item.desc}</p>

                {/* Quote */}
                <blockquote className="p-4 my-4 rounded" style={{ background: "#f96d00", color: "#fff" }}>
                  <i className="icofont-quote-left fs-2 me-2"></i>
                  Dynamically recapitalize distributed technologies and turnkey channels…
                  <footer className="blockquote-footer text-white mt-3">— Mellissa Hunter</footer>
                </blockquote>

                {/* Image + video */}
                <div className="video-thumb mt-4 mb-4 position-relative">
                  <img
                    src="/src/assets/images/blog/single/02.jpg"
                    className="w-100 rounded"
                    alt=""
                  />
                  <a
                    href="https://youtu.be/_W3R2WrvFy4"
                    className="video-button popup"
                  >
                    <i className="icofont-ui-play"></i>
                  </a>
                </div>

                <p>
                  Serenity has taken possession of my entire soul like these sweet
                  spring mornings…
                </p>

                {/* TAGS + SOCIAL */}
                <div className="post-footer d-flex justify-content-between align-items-center p-3 mt-4 border-top border-bottom">

                  {/* tags */}
                  <ul className="lab-ul tag-list d-flex gap-3 m-0">
                    <li><a href="#" className="tag-item">Agency</a></li>
                    <li><a href="#" className="tag-item">Business</a></li>
                    <li><a href="#" className="tag-item">Personal</a></li>
                  </ul>

                  {/* social */}
                  <ul className="lab-ul social-icons d-flex gap-3 m-0">
                    {socialList.map((s, i) => (
                      <li key={i}>
                        <a href={s.link} className={s.className}>
                          <i className={s.iconName}></i>
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* AUTHOR BOX */}
                <div className="authors mt-4 p-3 rounded d-flex align-items-center" style={{ background: "#f7f7f7" }}>
                  <img
                    src="/src/assets/images/blog/author.jpg"
                    style={{
                      width: 90,
                      height: 90,
                      borderRadius: "50%",
                      objectFit: "cover",
                      marginRight: 20,
                    }}
                  />
                  <div>
                    <h5 className="mb-1">Mellissa Hunter</h5>
                    <p className="m-0">
                      Completely actualize next-gen services and top-line architectures.
                    </p>
                  </div>
                </div>

                {/* COMMENTS SECTION */}
                <div className="comment-area mt-5">
                  <h4 className="mb-4">Comments</h4>

                  {comments.map((c, i) => (
                    <div key={i} className="d-flex mb-4">
                      <img
                        src={c.img}
                        style={{
                          width: 60,
                          height: 60,
                          borderRadius: "50%",
                          objectFit: "cover",
                          marginRight: 15,
                        }}
                      />
                      <div>
                        <h6>{c.name}</h6>
                        <span className="text-muted" style={{ fontSize: 13 }}>{c.time}</span>
                        <p className="mt-2 mb-0">{c.text}</p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* COMMENT FORM */}
                <div className="comment-form mt-5 p-4 border rounded bg-white">
                  <h4 className="mb-3">Leave a Comment</h4>
                  <div className="row">
                    <div className="col-md-6 mb-3">
                      <input type="text" className="form-control" placeholder="Your Name *" />
                    </div>
                    <div className="col-md-6 mb-3">
                      <input type="email" className="form-control" placeholder="Your Email *" />
                    </div>
                  </div>

                  <div className="mb-3">
                    <textarea className="form-control" rows="4" placeholder="Your Comment *"></textarea>
                  </div>

                  <button className="btn btn-primary px-4">Post Comment</button>
                </div>

              </div>
            </div>

            {/* RIGHT SIDE (SIDEBAR) */}
            <div className="col-lg-4 col-12">
              <div className="sidebar">

                <div className="widget mb-4">
                  <h4 className="widget-title">Search</h4>
                  <input type="text" className="form-control" placeholder="Search..." />
                </div>

                <div className="widget">
                  <h4 className="widget-title">Recent Posts</h4>
                  <ul className="lab-ul list-unstyled">
                    {blogList.slice(0, 3).map((b) => (
                      <li key={b.id} className="d-flex mb-3">
                        <img
                          src={b.img}
                          className="rounded"
                          style={{ width: 70, height: 50, objectFit: "cover" }}
                        />
                        <div className="ms-3">
                          <h6 className="mb-1">{b.title}</h6>
                          <span>{b.date}</span>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>

              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};

export default SingleBlog;
