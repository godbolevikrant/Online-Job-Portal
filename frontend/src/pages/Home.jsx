import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../api.js";
import JobCard from "../components/JobCard.jsx";
import { CATEGORIES } from "../util.js";

const categoryIcons = [
  "bi-code-slash",
  "bi-graph-up-arrow",
  "bi-megaphone",
  "bi-palette",
  "bi-currency-rupee",
  "bi-headset",
  "bi-briefcase",
  "bi-gear"
];

const POPULAR_SEARCHES = [
  "Frontend developer",
  "Data analyst",
  "Remote",
  "UI designer",
  "Sales executive"
];

const STEPS = [
  {
    icon: "bi-person-plus",
    title: "Create your profile",
    text: "Sign up in a minute and add your skills, experience and resume."
  },
  {
    icon: "bi-search",
    title: "Find the right job",
    text: "Search by title, skill, company or city, then narrow down by category."
  },
  {
    icon: "bi-send-check",
    title: "Apply and track",
    text: "Apply with one click and follow every application from your dashboard."
  }
];

const HIGHLIGHTS = [
  { icon: "bi-patch-check", text: "Verified employers and real openings" },
  { icon: "bi-lightning-charge", text: "Apply in one click with a saved profile" },
  { icon: "bi-bell", text: "Track the status of every application" },
  { icon: "bi-geo-alt", text: "Jobs in your city, or fully remote" }
];

const FAQS = [
  {
    q: "Is it free for job seekers?",
    a: "Yes. Creating a profile, searching jobs and applying are free for job seekers."
  },
  {
    q: "How do I apply for a job?",
    a: "Create an account, open a job and select Apply. Your profile and resume are sent to the employer, and you can track the status from your dashboard."
  },
  {
    q: "How can employers post a job?",
    a: "Register as an employer, fill in the job details and publish. You can then review and manage every application in one place."
  },
  {
    q: "Can I search for remote jobs?",
    a: "Yes. Type \"remote\" in the location field to see jobs that can be done from anywhere."
  }
];

export default function Home() {
  const navigate = useNavigate();

  const [q, setQ] = useState("");
  const [location, setLocation] = useState("");
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const loadJobs = useCallback(() => {
    setLoading(true);
    setError(false);

    api("/jobs")
      .then((data) => setJobs((data.jobs || []).slice(0, 6)))
      .catch(() => {
        setJobs([]);
        setError(true);
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadJobs();
  }, [loadJobs]);

  const search = (e) => {
    e.preventDefault();

    const params = new URLSearchParams();
    if (q.trim()) params.set("q", q.trim());
    if (location.trim()) params.set("location", location.trim());

    const query = params.toString();
    navigate(query ? `/jobs?${query}` : "/jobs");
  };

  const searchPopular = (term) => {
    navigate(`/jobs?q=${encodeURIComponent(term)}`);
  };

  return (
    <>
      {/* ============ HERO ============ */}
      <section className="bg-body-tertiary border-bottom">
        <div className="container py-5">
          <div className="row align-items-center g-5 py-lg-4">
            {/* Left: message + search */}
            <div className="col-lg-7">
              <span className="badge rounded-pill text-bg-primary-subtle text-primary-emphasis border border-primary-subtle px-3 py-2 mb-4">
                <i className="bi bi-stars me-2"></i>
                New jobs added every day
              </span>

              <h1 className="display-4 fw-bold lh-sm mb-3">
                Find work you actually want to do
              </h1>

              <p className="lead text-secondary mb-4 col-xl-10">
                Search openings from employers hiring right now, apply in a
                few clicks and keep track of every application.
              </p>

              <form
                onSubmit={search}
                className="bg-body rounded-4 shadow border p-2"
                role="search"
              >
                <div className="row g-2 align-items-center">
                  <div className="col-12 col-lg">
                    <div className="input-group">
                      <span className="input-group-text bg-transparent border-0 ps-3">
                        <i className="bi bi-search text-primary fs-5"></i>
                      </span>
                      <input
                        type="text"
                        className="form-control border-0 shadow-none py-3"
                        placeholder="Job title, skill or company"
                        aria-label="Job title, skill or company"
                        value={q}
                        onChange={(e) => setQ(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="col-auto d-none d-lg-block">
                    <div className="vr h-100 opacity-25"></div>
                  </div>

                  <div className="col-12 col-lg">
                    <div className="input-group">
                      <span className="input-group-text bg-transparent border-0 ps-3">
                        <i className="bi bi-geo-alt text-primary fs-5"></i>
                      </span>
                      <input
                        type="text"
                        className="form-control border-0 shadow-none py-3"
                        placeholder="City or remote"
                        aria-label="Location"
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="col-12 col-lg-auto">
                    <button
                      type="submit"
                      className="btn btn-primary btn-lg rounded-3 w-100 px-4 fw-semibold"
                    >
                      Search jobs
                    </button>
                  </div>
                </div>
              </form>

              <div className="d-flex flex-wrap align-items-center gap-2 mt-4">
                <span className="text-secondary small me-1">Popular:</span>
                {POPULAR_SEARCHES.map((term) => (
                  <button
                    key={term}
                    type="button"
                    className="btn btn-sm btn-outline-secondary rounded-pill"
                    onClick={() => searchPopular(term)}
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>

            {/* Right: highlights */}
            <div className="col-lg-5 d-none d-lg-block">
              <div className="card border-0 shadow-lg rounded-4">
                <div className="card-body p-4">
                  <h2 className="h5 fw-bold mb-1">Why job seekers choose us</h2>
                  <p className="text-secondary small mb-3">
                    Everything you need to go from search to offer.
                  </p>

                  <ul className="list-group list-group-flush">
                    {HIGHLIGHTS.map((item) => (
                      <li
                        key={item.text}
                        className="list-group-item d-flex align-items-center gap-3 px-0 py-3"
                      >
                        <span className="d-inline-flex align-items-center justify-content-center bg-primary-subtle text-primary rounded-3 p-2">
                          <i className={`bi ${item.icon} fs-5`}></i>
                        </span>
                        <span className="fw-medium">{item.text}</span>
                      </li>
                    ))}
                  </ul>

                  <Link
                    to="/register"
                    className="btn btn-dark w-100 rounded-3 mt-3 py-2 fw-semibold"
                  >
                    Create a free account
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <main>
        {/* ============ CATEGORIES ============ */}
        <section className="container py-5 my-lg-3">
          <div className="d-flex justify-content-between align-items-end flex-wrap gap-3 mb-4">
            <div>
              <h2 className="fw-bold mb-1">Browse by category</h2>
              <p className="text-secondary mb-0">
                Start with the kind of work you are looking for.
              </p>
            </div>

            <Link
              to="/jobs"
              className="link-primary fw-semibold text-decoration-none"
            >
              See all jobs
              <i className="bi bi-arrow-right ms-2"></i>
            </Link>
          </div>

          <div className="row g-3">
            {CATEGORIES.map((category, index) => (
              <div className="col-6 col-md-4 col-lg-3" key={category}>
                <Link
                  to={`/jobs?category=${encodeURIComponent(category)}`}
                  className="card h-100 border text-decoration-none text-body shadow-sm"
                >
                  <div className="card-body d-flex align-items-center gap-3">
                    <span className="d-inline-flex align-items-center justify-content-center bg-primary-subtle text-primary rounded-3 p-3 flex-shrink-0">
                      <i
                        className={`bi ${
                          categoryIcons[index % categoryIcons.length]
                        } fs-4`}
                      ></i>
                    </span>

                    <div className="flex-grow-1">
                      <h3 className="h6 fw-bold mb-0">{category}</h3>
                      <span className="text-secondary small">View jobs</span>
                    </div>

                    <i className="bi bi-chevron-right text-secondary"></i>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        </section>

        {/* ============ LATEST JOBS ============ */}
        <section className="bg-body-tertiary border-top border-bottom">
          <div className="container py-5 my-lg-3">
            <div className="d-flex justify-content-between align-items-end flex-wrap gap-3 mb-4">
              <div>
                <h2 className="fw-bold mb-1">Latest jobs</h2>
                <p className="text-secondary mb-0">
                  Recently posted by employers.
                </p>
              </div>

              <Link to="/jobs" className="btn btn-outline-primary fw-semibold">
                View all jobs
                <i className="bi bi-arrow-right ms-2"></i>
              </Link>
            </div>

            {loading ? (
              <div className="row g-4" aria-busy="true" aria-label="Loading jobs">
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <div className="col-12 col-md-6 col-lg-4" key={n}>
                    <div className="card border-0 shadow-sm h-100">
                      <div className="card-body placeholder-glow">
                        <span className="placeholder col-3 mb-3 rounded"></span>
                        <span className="placeholder placeholder-lg col-8 d-block mb-2 rounded"></span>
                        <span className="placeholder col-5 d-block mb-4 rounded"></span>
                        <span className="placeholder col-12 d-block mb-2 rounded"></span>
                        <span className="placeholder col-10 d-block rounded"></span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : error ? (
              <div className="alert alert-danger d-flex flex-wrap align-items-center justify-content-between gap-3 mb-0">
                <span>
                  <i className="bi bi-exclamation-triangle me-2"></i>
                  We could not load jobs. Check your connection and try again.
                </span>
                <button
                  type="button"
                  className="btn btn-sm btn-danger"
                  onClick={loadJobs}
                >
                  Try again
                </button>
              </div>
            ) : jobs.length === 0 ? (
              <div className="card border-0 shadow-sm text-center py-5">
                <div className="card-body">
                  <i className="bi bi-briefcase text-primary display-4"></i>
                  <h3 className="h5 fw-bold mt-3">No jobs posted yet</h3>
                  <p className="text-secondary">
                    Jobs will appear here as soon as employers publish them.
                  </p>
                  <Link to="/register" className="btn btn-primary">
                    Post the first job
                  </Link>
                </div>
              </div>
            ) : (
              <div className="row g-4">
                {jobs.map((job) => (
                  <div className="col-12 col-md-6 col-lg-4" key={job._id}>
                    <JobCard job={job} />
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* ============ HOW IT WORKS ============ */}
        <section className="container py-5 my-lg-3">
          <div className="text-center mx-auto col-lg-6 mb-5">
            <h2 className="fw-bold mb-2">How it works</h2>
            <p className="text-secondary mb-0">
              Three steps from searching to getting hired.
            </p>
          </div>

          <div className="row g-4 text-center">
            {STEPS.map((step, index) => (
              <div className="col-md-4" key={step.title}>
                <div className="position-relative d-inline-block mb-3">
                  <span className="d-inline-flex align-items-center justify-content-center bg-primary text-white rounded-circle p-4">
                    <i className={`bi ${step.icon} fs-2`}></i>
                  </span>
                  <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill text-bg-dark">
                    {index + 1}
                  </span>
                </div>
                <h3 className="h5 fw-bold">{step.title}</h3>
                <p className="text-secondary mb-0 mx-auto col-lg-9">
                  {step.text}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* ============ SEEKERS + EMPLOYERS ============ */}
        <section className="container pb-5">
          <div className="row g-4">
            <div className="col-lg-6">
              <div className="card h-100 border-0 bg-primary-subtle rounded-4">
                <div className="card-body p-4 p-lg-5">
                  <i className="bi bi-person-workspace text-primary display-5"></i>
                  <h2 className="h3 fw-bold mt-3">Looking for a job?</h2>
                  <p className="text-secondary mb-4">
                    Build your profile once and apply to as many jobs as you
                    like. Employers can find you, too.
                  </p>
                  <Link to="/register" className="btn btn-primary px-4 fw-semibold">
                    Create your profile
                  </Link>
                </div>
              </div>
            </div>

            <div className="col-lg-6">
              <div className="card h-100 border-0 text-bg-dark rounded-4">
                <div className="card-body p-4 p-lg-5">
                  <i className="bi bi-building text-info display-5"></i>
                  <h2 className="h3 fw-bold mt-3">Hiring for your team?</h2>
                  <p className="text-white-50 mb-4">
                    Publish openings, receive applications and manage
                    candidates from one dashboard.
                  </p>
                  <Link to="/register" className="btn btn-light px-4 fw-semibold">
                    Start hiring
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ============ FAQ ============ */}
        <section className="bg-body-tertiary border-top">
          <div className="container py-5 my-lg-3">
            <div className="row g-5">
              <div className="col-lg-4">
                <h2 className="fw-bold mb-2">Common questions</h2>
                <p className="text-secondary mb-0">
                  Quick answers for job seekers and employers.
                </p>
              </div>

              <div className="col-lg-8">
                <div className="accordion accordion-flush shadow-sm rounded-4 overflow-hidden" id="homeFaq">
                  {FAQS.map((item, index) => (
                    <div className="accordion-item" key={item.q}>
                      <h3 className="accordion-header">
                        <button
                          className={`accordion-button fw-semibold ${
                            index === 0 ? "" : "collapsed"
                          }`}
                          type="button"
                          data-bs-toggle="collapse"
                          data-bs-target={`#faq-${index}`}
                          aria-expanded={index === 0}
                          aria-controls={`faq-${index}`}
                        >
                          {item.q}
                        </button>
                      </h3>
                      <div
                        id={`faq-${index}`}
                        className={`accordion-collapse collapse ${
                          index === 0 ? "show" : ""
                        }`}
                        data-bs-parent="#homeFaq"
                      >
                        <div className="accordion-body text-secondary">
                          {item.a}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ============ FINAL CTA ============ */}
        <section className="container py-5">
          <div className="bg-primary bg-gradient text-white rounded-4 shadow p-4 p-md-5 text-center">
            <h2 className="fw-bold mb-2">Your next job is a search away</h2>
            <p className="text-white-50 mb-4">
              Join today and start applying in minutes.
            </p>
            <div className="d-flex flex-wrap justify-content-center gap-2">
              <Link to="/jobs" className="btn btn-light btn-lg fw-semibold px-4">
                Browse jobs
              </Link>
              <Link to="/register" className="btn btn-outline-light btn-lg fw-semibold px-4">
                Sign up free
              </Link>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}