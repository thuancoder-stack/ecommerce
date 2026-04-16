import React, { useState } from "react";
import PageHeader from "../components/PageHeader";

const Contact = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
  });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Có thể gửi data tới backend/email service ở đây
      console.log("Form submitted:", formData);
      alert("Message sent successfully!");
      setFormData({ name: "", email: "", phone: "", subject: "", message: "" });
      setSubmitted(true);
      setTimeout(() => setSubmitted(false), 3000);
    } catch (error) {
      console.error("Error sending message:", error);
      alert("Failed to send message. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <PageHeader title="Get In Touch With Us" curPage="Contact Us" />

      {/* ===== MAP SECTION ===== */}
      <div className="map-address-section padding-tb section-bg">
        <div className="container">
          <div className="row g-4">
            {/* GOOGLE MAP */}
            <div className="col-lg-7">
              <div
                className="w-100 rounded shadow-sm overflow-hidden"
                style={{ height: "400px" }}
              >
                <iframe
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3834.013486386539!2d108.15384037459988!3d16.064789939557787!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x314219266d830115%3A0x219aada8422a297f!2zNjQyIFTDtG4gxJDhu6ljIFRo4bqvbmcsIEhvw6AgS2jDoW5oIE5hbSwgTGnDqm4gQ2hp4buDdSwgxJDDoCBO4bq1bmcgNTUwMDAwLCBWaeG7h3QgTmFt!5e0!3m2!1svi!2s!4v1765445758072!5m2!1svi!2s"
                  width="100%"
                  height="100%"
                  style={{ border: 0 }}
                  allowFullScreen=""
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  title="Company Location Map"
                ></iframe>
              </div>
            </div>

            {/* CONTACT INFO */}
            <div className="col-lg-5">
              <div className="p-4 bg-white rounded shadow-sm mb-3">
                <h5 className="fw-bold">
                  <i className="icofont-location-pin text-success me-2"></i>
                  Office Address
                </h5>
                <p className="mb-0">459 Tôn Đức Thắng, Liên Chiểu, Đà Nẵng</p>
              </div>

              <div className="p-4 bg-white rounded shadow-sm mb-3">
                <h5 className="fw-bold">
                  <i className="icofont-phone text-primary me-2"></i>
                  Phone Number
                </h5>
                <p className="mb-0">+84 123 456 754654654</p>
              </div>

              <div className="p-4 bg-white rounded shadow-sm">
                <h5 className="fw-bold">
                  <i className="icofont-email text-danger me-2"></i>
                  Email
                </h5>
                <p className="mb-0">contact@dattttyourwebsite.com</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ===== CONTACT FORM ===== */}
      <div className="contact-section padding-tb">
        <div className="container">
          <div className="section-header text-center">
            <span className="subtitle">Contact Us</span>
            <h2 className="title">Send Us A Message</h2>
          </div>

          <div className="section-wrapper">
            {submitted && (
              <div className="alert alert-success text-center mb-4">
                Thank you! Your message has been sent successfully.
              </div>
            )}

            <form className="contact-form" onSubmit={handleSubmit}>
              <div className="form-group mb-3">
                <input
                  type="text"
                  name="name"
                  id="name"
                  placeholder="Your Name *"
                  className="form-control"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group mb-3">
                <input
                  type="email"
                  name="email"
                  id="email"
                  placeholder="Your Email *"
                  className="form-control"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group mb-3">
                <input
                  type="tel"
                  name="phone"
                  id="phone"
                  placeholder="Phone Number *"
                  className="form-control"
                  value={formData.phone}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group mb-3">
                <input
                  type="text"
                  name="subject"
                  id="subject"
                  placeholder="Subject"
                  className="form-control"
                  value={formData.subject}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group mb-3">
                <textarea
                  name="message"
                  id="message"
                  rows="5"
                  placeholder="Write Your Message *"
                  className="form-control"
                  value={formData.message}
                  onChange={handleChange}
                  required
                ></textarea>
              </div>

              <div className="text-center mt-4">
                <button
                  type="submit"
                  className="btn btn-primary px-4 py-2"
                  disabled={loading}
                >
                  {loading ? "Sending..." : "Send Message"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contact;