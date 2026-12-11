
import { useState } from "react";

export default function Contact() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    subject: "",
    message: ""
  });

  const [submitted, setSubmitted] = useState(false);

  function handleChange(e) {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  }

  function handleSubmit(e) {
    e.preventDefault();

    // Connect this form to a backend API to send messages.
    console.log("Contact form data:", form);

    setSubmitted(true);
    setForm({
      name: "",
      email: "",
      subject: "",
      message: ""
    });
  }

  return (
    <div className="container py-5">
      {/* Header */}
      <div className="text-center mb-5">
        <h1 className="fw-bold display-5">Contact Us</h1>
        <p className="text-secondary">
          Have a question or need assistance? We'd love to hear from you.
        </p>
      </div>

      <div className="row g-4">
        {/* Contact Information */}
        <div className="col-lg-5">
          <div className="bg-primary text-white rounded-4 p-4 p-md-5 h-100">
            <h3 className="fw-bold mb-3">Get in Touch</h3>
            <p className="mb-4">
              Contact us for support, feedback, or any questions
              about our job portal.
            </p>

            <div className="d-flex align-items-start mb-4">
              <i className="bi bi-envelope-fill fs-4 me-3"></i>
              <div>
                <h6 className="fw-bold mb-1">Email</h6>
                <p className="mb-0">support@example.com</p>
              </div>
            </div>

            <div className="d-flex align-items-start mb-4">
              <i className="bi bi-telephone-fill fs-4 me-3"></i>
              <div>
                <h6 className="fw-bold mb-1">Phone</h6>
                <p className="mb-0">+91 XXXXX XXXXX</p>
              </div>
            </div>

            <div className="d-flex align-items-start mb-4">
              <i className="bi bi-geo-alt-fill fs-4 me-3"></i>
              <div>
                <h6 className="fw-bold mb-1">Location</h6>
                <p className="mb-0">India</p>
              </div>
            </div>

            <hr className="border-light opacity-50" />

            <h6 className="fw-bold mb-3">Follow Us</h6>
            <div className="d-flex gap-3 fs-4">
              <a href="https://www.linkedin.com" target="_blank"
                rel="noreferrer" className="text-white">
                <i className="bi bi-linkedin"></i>
              </a>
              <a href="https://www.instagram.com" target="_blank"
                rel="noreferrer" className="text-white">
                <i className="bi bi-instagram"></i>
              </a>
              <a href="https://www.facebook.com" target="_blank"
                rel="noreferrer" className="text-white">
                <i className="bi bi-facebook"></i>
              </a>
            </div>
          </div>
        </div>

        {/* Contact Form */}
        <div className="col-lg-7">
          <div className="card border-0 shadow-sm rounded-4 p-4 p-md-5">
            <h3 className="fw-bold mb-4">Send Us a Message</h3>

            {submitted && (
              <div className="alert alert-success alert-dismissible fade show">
                Your message has been submitted successfully!
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setSubmitted(false)}
                ></button>
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label fw-semibold">Full Name</label>
                <input
                  type="text"
                  name="name"
                  className="form-control"
                  placeholder="Enter your name"
                  value={form.name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="mb-3">
                <label className="form-label fw-semibold">Email Address</label>
                <input
                  type="email"
                  name="email"
                  className="form-control"
                  placeholder="Enter your email"
                  value={form.email}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="mb-3">
                <label className="form-label fw-semibold">Subject</label>
                <input
                  type="text"
                  name="subject"
                  className="form-control"
                  placeholder="Enter subject"
                  value={form.subject}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="mb-4">
                <label className="form-label fw-semibold">Message</label>
                <textarea
                  name="message"
                  className="form-control"
                  rows="5"
                  placeholder="Write your message..."
                  value={form.message}
                  onChange={handleChange}
                  required
                ></textarea>
              </div>

              <button type="submit" className="btn btn-primary btn-lg w-100">
                Send Message <i className="bi bi-send ms-2"></i>
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
