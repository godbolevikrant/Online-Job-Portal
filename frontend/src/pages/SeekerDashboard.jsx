
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, downloadResume } from "../api.js";
import JobCard from "../components/JobCard.jsx";
import { timeAgo } from "../util.js";

export default function SeekerDashboard() {
  const [tab, setTab] = useState("applications");
  const [applications, setApplications] = useState([]);
  const [saved, setSaved] = useState([]);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    Promise.all([
      api("/applications/mine"),
      api("/jobs/saved"),
    ])
      .then(([a, s]) => {
        if (!active) return;

        setApplications(a.applications || []);
        setSaved(s.jobs || []);
      })
      .catch((e) => {
        if (active) setError(e.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const viewResume = async (application) => {
    setError("");
    setDownloading(application._id);

    try {
      await downloadResume(
        application._id,
        application.resumeName
      );
    } catch (e) {
      setError(e.message || "Unable to download resume.");
    } finally {
      setDownloading("");
    }
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case "accepted":
        return "success";

      case "rejected":
        return "danger";

      case "reviewing":
        return "info";

      case "shortlisted":
        return "primary";

      case "pending":
        return "warning";

      default:
        return "secondary";
    }
  };

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div
          className="spinner-border text-primary"
          role="status"
        >
          <span className="visually-hidden">Loading...</span>
        </div>
        <p className="text-muted mt-3">
          Loading your dashboard...
        </p>
      </div>
    );
  }

  return (
    <div className="container-fluid px-3 px-md-5 py-5">

      {/* Dashboard Header */}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">

        <div>
          <span className="badge bg-primary-subtle text-primary mb-2">
            JOB SEEKER
          </span>

          <h2 className="fw-bold mb-2">
            My Dashboard
          </h2>

          <p className="text-muted mb-0">
            Track your applications and manage your saved jobs.
          </p>
        </div>

        <Link to="/jobs" className="btn btn-primary">
          <i className="bi bi-search me-2"></i>
          Explore Jobs
        </Link>

      </div>

      {/* Error Message */}
      {error && (
        <div className="alert alert-danger alert-dismissible fade show">
          <i className="bi bi-exclamation-circle me-2"></i>
          {error}

          <button
            type="button"
            className="btn-close"
            onClick={() => setError("")}
          ></button>
        </div>
      )}

      {/* Dashboard Statistics */}
      <div className="row g-3 mb-4">

        <div className="col-12 col-md-6">
          <div className="card border-0 shadow-sm rounded-4 h-100">
            <div className="card-body p-4 d-flex justify-content-between align-items-center">

              <div>
                <p className="text-muted mb-2">
                  Total Applications
                </p>

                <h2 className="fw-bold mb-0">
                  {applications.length}
                </h2>
              </div>

              <div className="bg-primary-subtle text-primary rounded-3 p-3">
                <i className="bi bi-file-earmark-text fs-3"></i>
              </div>

            </div>
          </div>
        </div>

        <div className="col-12 col-md-6">
          <div className="card border-0 shadow-sm rounded-4 h-100">
            <div className="card-body p-4 d-flex justify-content-between align-items-center">

              <div>
                <p className="text-muted mb-2">
                  Saved Jobs
                </p>

                <h2 className="fw-bold mb-0">
                  {saved.length}
                </h2>
              </div>

              <div className="bg-warning-subtle text-warning rounded-3 p-3">
                <i className="bi bi-bookmark-star fs-3"></i>
              </div>

            </div>
          </div>
        </div>

      </div>

      {/* Dashboard Tabs */}
      <div className="card border-0 shadow-sm rounded-4">

        <div className="card-header bg-white border-bottom p-3">

          <ul className="nav nav-pills gap-2" role="tablist">

            <li className="nav-item" role="presentation">
              <button
                type="button"
                role="tab"
                aria-selected={tab === "applications"}
                className={`nav-link ${
                  tab === "applications" ? "active" : "text-dark"
                }`}
                onClick={() => setTab("applications")}
              >
                <i className="bi bi-file-earmark-text me-2"></i>
                Applications
                <span className="badge bg-light text-dark ms-2">
                  {applications.length}
                </span>
              </button>
            </li>

            <li className="nav-item" role="presentation">
              <button
                type="button"
                role="tab"
                aria-selected={tab === "saved"}
                className={`nav-link ${
                  tab === "saved" ? "active" : "text-dark"
                }`}
                onClick={() => setTab("saved")}
              >
                <i className="bi bi-bookmark me-2"></i>
                Saved Jobs
                <span className="badge bg-light text-dark ms-2">
                  {saved.length}
                </span>
              </button>
            </li>

          </ul>

        </div>

        <div className="card-body p-3 p-md-4">

          {/* Applications Tab */}
          {tab === "applications" && (
            <div>

              <div className="mb-4">
                <h5 className="fw-bold mb-1">
                  My Applications
                </h5>

                <p className="text-muted small mb-0">
                  View your submitted job applications and their status.
                </p>
              </div>

              {applications.length === 0 ? (

                <div className="text-center py-5">

                  <i className="bi bi-file-earmark-x display-3 text-secondary"></i>

                  <h5 className="fw-bold mt-3">
                    No applications yet
                  </h5>

                  <p className="text-muted">
                    You haven't applied for any jobs yet.
                    Start exploring opportunities today.
                  </p>

                  <Link to="/jobs" className="btn btn-primary mt-2">
                    Browse Jobs
                  </Link>

                </div>

              ) : (

                <div className="d-flex flex-column gap-3">

                  {applications.map((a) => (

                    <div
                      className="card border rounded-3"
                      key={a._id}
                    >

                      <div className="card-body p-3 p-md-4">

                        <div className="row align-items-center g-3">

                          <div className="col-12 col-md">

                            <h5 className="fw-bold mb-2">

                              {a.job ? (
                                <Link
                                  to={`/jobs/${a.job._id}`}
                                  className="text-decoration-none text-dark"
                                >
                                  {a.job.title}
                                </Link>
                              ) : (
                                "Job removed"
                              )}

                            </h5>

                            {a.job && (
                              <p className="text-muted mb-2">
                                <i className="bi bi-building me-2"></i>
                                {a.job.company}
                              </p>
                            )}

                            <p className="text-muted small mb-3">
                              <i className="bi bi-clock me-1"></i>
                              Applied {timeAgo(a.createdAt)}
                            </p>

                            <button
                              type="button"
                              className="btn btn-outline-primary btn-sm"
                              onClick={() => viewResume(a)}
                              disabled={downloading === a._id}
                            >
                              {downloading === a._id ? (
                                <>
                                  <span className="spinner-border spinner-border-sm me-2"></span>
                                  Downloading...
                                </>
                              ) : (
                                <>
                                  <i className="bi bi-download me-2"></i>
                                  Download Resume
                                </>
                              )}
                            </button>

                          </div>

                          <div className="col-12 col-md-auto">

                            <span
                              className={`badge bg-${getStatusColor(a.status)}-subtle text-${getStatusColor(a.status)} px-3 py-2`}
                            >
                              {a.status || "Pending"}
                            </span>

                          </div>

                        </div>

                      </div>

                    </div>

                  ))}

                </div>

              )}

            </div>
          )}

          {/* Saved Jobs Tab */}
          {tab === "saved" && (
            <div>

              <div className="mb-4">
                <h5 className="fw-bold mb-1">
                  Saved Jobs
                </h5>

                <p className="text-muted small mb-0">
                  Your bookmarked jobs are available here.
                </p>
              </div>

              {saved.length === 0 ? (

                <div className="text-center py-5">

                  <i className="bi bi-bookmark-x display-3 text-secondary"></i>

                  <h5 className="fw-bold mt-3">
                    No saved jobs
                  </h5>

                  <p className="text-muted">
                    You haven't saved any jobs yet.
                    Explore jobs and bookmark the ones you like.
                  </p>

                  <Link to="/jobs" className="btn btn-primary mt-2">
                    Explore Jobs
                  </Link>

                </div>

              ) : (

                <div className="row g-3">

                  {saved.map((job) => (
                    <div className="col-12" key={job._id}>
                      <JobCard job={job} />
                    </div>
                  ))}

                </div>

              )}

            </div>
          )}

        </div>
      </div>

    </div>
  );
}
