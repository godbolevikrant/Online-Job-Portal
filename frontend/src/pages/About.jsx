
import { Link } from "react-router-dom";

export default function About() {
  return (
    <div className="container py-5">
      {/* Hero Section */}
      <div className="bg-primary text-white rounded-4 p-4 p-md-5 mb-5">
        <div className="row align-items-center">
          <div className="col-lg-8">
            <h1 className="display-5 fw-bold mb-3">
              About Our Job Portal
            </h1>
            <p className="lead mb-0">
              Connecting talented people with great opportunities.
              We make job searching and recruitment simple, accessible,
              and efficient.
            </p>
          </div>
          <div className="col-lg-4 text-center mt-4 mt-lg-0">
            <i className="bi bi-briefcase-fill display-1"></i>
          </div>
        </div>
      </div>

      {/* Mission and Vision */}
      <div className="row g-4 mb-5">
        <div className="col-md-6">
          <div className="card border-0 shadow-sm h-100 p-4">
            <div className="text-primary fs-1 mb-3">
              <i className="bi bi-bullseye"></i>
            </div>
            <h3 className="fw-bold">Our Mission</h3>
            <p className="text-secondary mb-0">
              Our mission is to simplify the recruitment process by
              connecting job seekers with employers and helping people
              discover meaningful career opportunities.
            </p>
          </div>
        </div>

        <div className="col-md-6">
          <div className="card border-0 shadow-sm h-100 p-4">
            <div className="text-primary fs-1 mb-3">
              <i className="bi bi-eye-fill"></i>
            </div>
            <h3 className="fw-bold">Our Vision</h3>
            <p className="text-secondary mb-0">
              We aim to build a trusted platform where every job seeker
              can find opportunities and every employer can discover
              the right talent.
            </p>
          </div>
        </div>
      </div>

      {/* Why Choose Us */}
      <div className="text-center mb-4">
        <h2 className="fw-bold">Why Choose Us?</h2>
        <p className="text-secondary">
          Everything you need to move forward in your career.
        </p>
      </div>

      <div className="row g-4 mb-5">
        {[
          {
            icon: "bi-search",
            title: "Easy Job Search",
            description: "Discover jobs based on your skills, interests, and preferences."
          },
          {
            icon: "bi-building",
            title: "For Employers",
            description: "Post job openings and connect with qualified candidates."
          },
          {
            icon: "bi-shield-check",
            title: "Simple & Accessible",
            description: "A user-friendly platform designed for job seekers and recruiters."
          },
          {
            icon: "bi-graph-up-arrow",
            title: "Career Growth",
            description: "Explore opportunities that help you grow professionally."
          }
        ].map((item, index) => (
          <div className="col-md-6 col-lg-3" key={index}>
            <div className="card border-0 shadow-sm h-100 text-center p-4">
              <i className={`bi ${item.icon} text-primary fs-1 mb-3`}></i>
              <h5 className="fw-bold">{item.title}</h5>
              <p className="text-secondary small mb-0">
                {item.description}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* CTA */}
      <div className="bg-light rounded-4 text-center p-4 p-md-5">
        <h2 className="fw-bold">Ready to Find Your Next Opportunity?</h2>
        <p className="text-secondary">
          Start exploring jobs and take the next step in your career.
        </p>
        <Link to="/jobs" className="btn btn-primary btn-lg">
          Explore Jobs <i className="bi bi-arrow-right ms-2"></i>
        </Link>
      </div>
    </div>
  );
}
