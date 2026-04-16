import React from "react";
import { Link } from "react-router-dom";
import PageHeader from "../components/PageHeader";
import blogList from "../utils/blogdata";
import "../utils/blog.css";
const Blog = () => {
  return (
    <div>
      <PageHeader title="Blog Page" curPage="Blogs" />

      <div className="blog-section padding-tb section-bg">
        <div className="container">
          <div className="section-wrapper">

            <div className="row row-cols-1 row-cols-md-2 row-cols-xl-3 g-4 justify-content-center">

              {(blogList ?? []).map((blog) => (
                <div key={blog.id} className="col">
                  <div className="post-item">
                    <div className="post-inner">

                      {/* Image */}
                      <div className="post-thumb">
                        <Link to={`/blog/${blog.id}`}>
                          <img
                            src={blog.imgUrl}
                            alt={blog.imgAlt}
                            className="w-100"
                            style={{ height: "240px", objectFit: "cover" }}
                          />
                        </Link>
                      </div>

                      {/* Content */}
                      <div className="post-content px-2 pt-3">
                        <h4 className="post-title fw-bold" style={{ color: "#d35400" }}>
                          <Link to={`/blog/${blog.id}`} className="text-dark text-decoration-none">
                            {blog.title}
                          </Link>
                        </h4>

                        {/* Meta */}
                        <ul className="lab-ul d-flex gap-3 mb-2 text-secondary" style={{ fontSize: "14px" }}>
                          {blog.metalist.map((meta, i) => (
                            <li key={i} className="d-flex align-items-center gap-1">
                              <i className={meta.iconName}></i>
                              {meta.text}
                            </li>
                          ))}
                        </ul>

                        {/* Description */}
                        <p className="text-secondary">{blog.desc}</p>
                      </div>

                     
                      {/* Footer */}
                      <div className="post-footer d-flex justify-content-between align-items-center px-3 pb-3">

                      {/* Nút Read More */}
                      <Link 
                        to={`/blog/${blog.id}`} 
                        className="readmore-btn text-decoration-none"
                      >
                        Read More
                      </Link>

                      {/* Icon comment */}
                      <div className="comment-box d-flex align-items-center gap-1">
                        <i className="icofont-speech-comments"></i>
                        <span>{blog.commentCount}</span>
                      </div>

                    </div>



                    </div>
                  </div>
                </div>
              ))}

            </div>

          </div>
        </div>
      </div>
    </div>
  );
};

export default Blog;
