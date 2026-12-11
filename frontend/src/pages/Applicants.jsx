
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api, downloadResume } from "../api.js";
import { STATUSES, timeAgo } from "../util.js";

export default function Applicants() {
  const { id } = useParams();

  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState("");
  const [downloading, setDownloading] = useState("");

  useEffect(() => {
    let active = true;

    setLoading(true);
    setError("");
    setData(null);

    api(`/applications/job/${id}`)
      .then((result) => {
        if (active) setData(result);
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  const setStatus = async (appId, status) => {
    if (updating) return;

    setUpdating(appId);
    setError("");

    try {
      await api(`/applications/${appId}/status`, {
        method: "PATCH",
        body: { status },
      });

      setData((prev) => ({
        ...prev,
        applications: prev.applications.map((a) =>
          a._id === appId ? { ...a, status } : a
        ),
      }));
    } catch (err) {
      setError(err.message || "Unable to update application status.");
    } finally {
      setUpdating("");
    }
  };

  const viewResume = async (application) => {
    setDownloading(application._id);
    setError("");

    try {
      await downloadResume(
        application._id,
        application.resumeName
      );
    } catch (err) {
      setError(err.message || "Unable to download resume.");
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

      case "shortlisted":
        return "primary";

      case "reviewing":
        return "info";

      case "pending":
        return "warning";

      default:
        return "secondary";
    }
  };

  // Loading State
  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>

        <p className="text-muted mt-3">
          Loading applicants...
        </p>
      </div>
    );
  }

  // Error State
  if (!data) {
    return (
      <div className="container py-5">
        <div className="alert alert-danger">
          <i className="bi bi-exclamation-circle me-2"></i>
          {error || "Unable to load applicants."}
        </div>

        <Link to="/employer" className="btn btn-outline-primary">
          Back to My Jobs
        </Link>
      </div>
    );
  }

  const applications = data.applications || [];

  const total = applications.length;

  const accepted = applications.filter(
    (a) => a.status?.toLowerCase() === "accepted"
  ).length;

  const rejected = applications.filter(
    (a) => a.status?.toLowerCase() === "rejected"
  ).length;

  const pending = applications.filter(
    (a) => ["pending", "reviewing", "shortlisted"].includes(
      a.status?.toLowerCase()
    )
  ).length;

  return (
    <div className="container-fluid px-3 px-md-5 py-5">

      {/* Page Header */}
      <div className="mb-4">

        <Link
          to="/employer"
          className="text-decoration-none text-muted"
        >
          <i className="bi bi-arrow-left me-2"></i>
          Back to My Jobs
        </Link>

        <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mt-4">

          <div>
            <span className="badge bg-primary-subtle text-primary mb-2">
              EMPLOYER DASHBOARD
            </span>

            <h2 className="fw-bold mb-2">
              Applicants
            </h2>

            <h5 className="text-primary mb-2">
              {data.job?.title || "Job Applicants"}
            </h5>

            <p className="text-muted mb-0">
              <i className="bi bi-building me-2"></i>
              {data.job?.company || "Company"}
              {data.job?.location && (
                <>
                  <span className="mx-2">|</span>
                  <i className="bi bi-geo-alt me-1"></i>
                  {data.job.location}
                </>
              )}
            </p>
          </div>

          <Link
            to={`/jobs/${id}`}
            className="btn btn-outline-primary"
          >
            <i className="bi bi-eye me-2"></i>
            View Job
          </Link>

        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="alert alert-danger alert-dismissible fade show">
          {error}

          <button
            type="button"
            className="btn-close"
            onClick={() => setError("")}
          ></button>
        </div>
      )}

      {/* Statistics */}
      <div className="row g-3 mb-4">

        <div className="col-12 col-sm-6 col-xl-3">
          <div className="card border-0 shadow-sm rounded-4 h-100">
            <div className="card-body p-4 d-flex justify-content-between align-items-center">
              <div>
                <p className="text-muted mb-2">
                  Total Applicants
                </p>
                <h3 className="fw-bold mb-0">{total}</h3>
              </div>

              <div className="bg-primary-subtle text-primary rounded-3 p-3">
                <i className="bi bi-people fs-3"></i>
              </div>
            </div>
          </div>
        </div>

        <div className="col-12 col-sm-6 col-xl-3">
          <div className="card border-0 shadow-sm rounded-4 h-100">
            <div className="card-body p-4 d-flex justify-content-between align-items-center">
              <div>
                <p className="text-muted mb-2">
                  Under Review
                </p>
                <h3 className="fw-bold mb-0">{pending}</h3>
              </div>

              <div className="bg-warning-subtle text-warning rounded-3 p-3">
                <i className="bi bi-hourglass-split fs-3"></i>
              </div>
            </div>
          </div>
        </div>

        <div className="col-12 col-sm-6 col-xl-3">
          <div className="card border-0 shadow-sm rounded-4 h-100">
            <div className="card-body p-4 d-flex justify-content-between align-items-center">
              <div>
                <p className="text-muted mb-2">
                  Accepted
                </p>
                <h3 className="fw-bold mb-0">{accepted}</h3>
              </div>

              <div className="bg-success-subtle text-success rounded-3 p-3">
                <i className="bi bi-check-circle fs-3"></i>
              </div>
            </div>
          </div>
        </div>

        <div className="col-12 col-sm-6 col-xl-3">
          <div className="card border-0 shadow-sm rounded-4 h-100">
            <div className="card-body p-4 d-flex justify-content-between align-items-center">
              <div>
                <p className="text-muted mb-2">
                  Rejected
                </p>
                <h3 className="fw-bold mb-0">{rejected}</h3>
              </div>

              <div className="bg-danger-subtle text-danger rounded-3 p-3">
                <i className="bi bi-x-circle fs-3"></i>
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* Applicants List */}
      <div className="card border-0 shadow-sm rounded-4">

        <div className="card-header bg-white border-bottom p-4">

          <h5 className="fw-bold mb-1">
            All Applicants
          </h5>

          <p className="text-muted small mb-0">
            Review candidate profiles and manage their application status.
          </p>

        </div>

        <div className="card-body p-3 p-md-4">

          {applications.length === 0 ? (

            <div className="text-center py-5">

              <i className="bi bi-person-x display-3 text-secondary"></i>

              <h5 className="fw-bold mt-3">
                No applicants yet
              </h5>

              <p className="text-muted mb-0">
                Applicants will appear here when someone applies for this job.
              </p>

            </div>

          ) : (

            <div className="d-flex flex-column gap-3">

              {applications.map((a) => (

                <div
                  className="card border rounded-3"
                  key={a._id}
                >

                  <div className="card-body p-3 p-md-4">

                    {/* Applicant Information */}
                    <div className="row g-3 align-items-center">

                      <div className="col-12 col-md">

                        <div className="d-flex align-items-center gap-3">

                          <div className="bg-primary-subtle text-primary rounded-circle p-3">
                            <i className="bi bi-person fs-4"></i>
                          </div>

                          <div>
                            <h5 className="fw-bold mb-1">
                              {a.applicant?.name || "Deleted user"}
                            </h5>

                            <p className="text-muted mb-1">
                              <i className="bi bi-envelope me-2"></i>
                              {a.applicant?.email || "Email unavailable"}
                            </p>

                            <small className="text-muted">
                              <i className="bi bi-clock me-1"></i>
                              Applied {timeAgo(a.createdAt)}
                            </small>
                          </div>

                        </div>

                      </div>

                      {/* Status */}
                      <div className="col-12 col-md-auto">

                        <label
                          htmlFor={`status-${a._id}`}
                          className="form-label fw-semibold small"
                        >
                          Application Status
                        </label>

                        <select
                          id={`status-${a._id}`}
                          className={`form-select border-${getStatusColor(a.status)}`}
                          value={a.status}
                          disabled={updating === a._id}
                          onChange={(e) =>
                            setStatus(a._id, e.target.value)
                          }
                        >
                          {STATUSES.map((status) => (
                            <option key={status} value={status}>
                              {status}
                            </option>
                          ))}
                        </select>

                        {updating === a._id && (
                          <small className="text-muted">
                            Updating...
                          </small>
                        )}

                      </div>

                    </div>

                    {/* Cover Letter */}
                    {a.coverLetter && (
                      <>
                        <hr className="my-3" />

                        <h6 className="fw-bold mb-2">
                          <i className="bi bi-file-text me-2 text-primary"></i>
                          Cover Letter
                        </h6>

                        <p className="text-muted mb-0 text-break" style={{ whiteSpace: "pre-wrap" }}>
                          {a.coverLetter}
                        </p>
                      </>
                    )}

                    {/* Resume Download */}
                    <hr className="my-3" />

                    <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-3">

                      <div>
                        <p className="fw-semibold mb-1">
                          <i className="bi bi-file-earmark-pdf me-2 text-danger"></i>
                          Resume
                        </p>

                        <small className="text-muted">
                          {a.resumeName || "Resume attachment"}
                        </small>
                      </div>

                      <button
                        type="button"
                        className="btn btn-outline-primary btn-sm"
                        disabled={downloading === a._id}
                        onClick={() => viewResume(a)}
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

                  </div>
                </div>

              ))}

            </div>

          )}

        </div>
      </div>

    </div>
  );
}
