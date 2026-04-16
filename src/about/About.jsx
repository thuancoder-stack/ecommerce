import React from "react";
import PageHeader from "../components/PageHeader";
const featureList = [
  {
    icon: "icofont-ui-user-group",
    title: "Skilled Instructors",
    desc: "Distinctively provide acces multifunc to users whereas communicate leveraged services.",
    bg: "#e5f4ea",
  },
  {
    icon: "icofont-certificate-alt-1",
    title: "Get Certificate",
    desc: "Distinctively provide acces multifunc to users whereas communicate leveraged services.",
    bg: "#e9f4ff",
  },
  {
    icon: "icofont-read-book",
    title: "Online Classes",
    desc: "Distinctively provide acces multifunc to users whereas communicate leveraged services.",
    bg: "#fff4ea",
  },
];

const About = () => {
  return (
    <div>
      <PageHeader title="About Our Brand" curPage="About" />

      <div className="about-section style-3 padding-tb section-bg">
        <div className="container">
          <div className="row align-items-center justify-content-between">

            {/* LEFT IMAGE AREA */}
            <div className="col-lg-5 col-12 mb-4 mb-lg-0 position-relative">

              {/* Main Image */}
              <div className="big-thumb shadow rounded overflow-hidden">
                <img
                  src="/src/assets/images/about/01.jpg"
                  alt="about"
                  className="w-100"
                />
              </div>

              {/* 30+ Box */}
              <div
                className="exp-box text-center text-white fw-bold rounded"
                style={{
                  position: "absolute",
                  bottom: "-20px",
                  left: "-20px",
                  background: "#f96d00",
                  padding: "20px 30px",
                  boxShadow: "0 5px 15px rgba(0,0,0,0.2)",
                }}
              >
                <h2 className="m-0" style={{ fontSize: 36 }}>30+</h2>
                <p className="m-0">Years Of<br />Experiences</p>
              </div>

              {/* Small Image */}
              <div
                className="small-thumb shadow rounded overflow-hidden"
                style={{
                  position: "absolute",
                  bottom: "-40px",
                  right: "-30px",
                  width: "55%",
                  borderRadius: "8px",
                }}
              >
                <img
                  src="/src/assets/images/about/02.jpg"
                  alt="about"
                  className="w-100"
                />
              </div>
            </div>

            {/* RIGHT TEXT CONTENT */}
            <div className="col-lg-6 col-12 ps-lg-5 mt-5 mt-lg-0">

              {/* About Title */}
              <p
                className="text-uppercase fw-bold mb-2"
                style={{ color: "#f96d00", letterSpacing: "2px" }}
              >
                About Our Brand
              </p>

              <h2 className="fw-bold mb-3">
                Good Qualification Services And<br />
                Better Experiences
              </h2>

              <p className="mb-4">
                Distinctively provide acces multifunc to users whereas transparent
                processes incentivize efficient functionalities rather than 
                extensible architecture communicate leveraged services and cross-platform.
              </p>

              {/* Feature List */}
              <div className="feature-list">
                {featureList.map((item, i) => (
                  <div className="d-flex mb-4" key={i}>
                    <div
                      className="icon rounded-circle d-flex align-items-center justify-content-center me-3"
                      style={{
                        width: 60,
                        height: 60,
                        background: item.bg,
                        fontSize: 24,
                        color: "#000",
                      }}
                    >
                      <i className={item.icon}></i>
                    </div>

                    <div>
                      <h5 className="fw-bold">{item.title}</h5>
                      <p className="mb-0">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Button */}
              <a
                className="btn text-white px-4 py-2 mt-3"
                style={{ background: "#f96d00", borderRadius: "4px" }}
                href="#"
              >
                Read More
              </a>

            </div>

          </div>
        </div>
      </div>
    </div>
  );
};

export default About;
