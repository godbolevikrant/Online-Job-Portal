import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api.js";
import { timeAgo } from "../util.js";

export default function EmployerDashboard() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState(null);
  const [jobToDelete, setJobToDelete] = useState(null);

  useEffect(() => {
    api("/jobs/employer/mine")
      .then((d) => setJobs(d.jobs))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const toggleStatus = async (job) => {
    const status = job.status === "open" ? "closed" : "open";
    setBusyId(job._id);
    try {
      await api(`/jobs/${job._id}`, { method: "PUT", body: { status } });
      setJobs((list) => list.map((j) => (j._id === job._id ? { ...j, status } : j)));
    } catch (e) {
      setError(e.message);
    } finally {
      setBusyId(null);
    }
  };

  const confirmRemove = async () => {
    const job = jobToDelete;
    if (!job) return;
    setBusyId(job._id);
    try {
      await api(`/jobs/${job._id}`, { method: "DELETE" });
      setJobs((list) => list.filter((j) => j._id !== job._id));
      setJobToDelete(null);
    } catch (e) {
      setError(e.message);
      setJobToDelete(null);
    } finally {
      setBusyId(null);
    }
  };

  const openCount = jobs.filter((j) => j.status === "open").length;
  const applicantTotal = jobs.reduce((sum, j) => sum + (j.applicantCount ?? 0), 0);

  const stats = [
    { icon: "bi-briefcase", label: "Total jobs", value: jobs.length, tone: "primary" },
    { icon: "bi-door-open", label: "Open jobs", value: openCount, tone: "success" },
    { icon: "bi-people", label: "Total applicants", value: applicantTotal, tone: "info" }
  ];

  return (
    <div className="container py-4 py-lg-5">
      {/* Header */}
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h1 className="fw-bold mb-1">My jobs</h1>
          <p className="text-secondary mb-0">
            Manage your openings and review who has applied.
          </p>
        </div>

        <Link className="btn btn-primary btn-lg fw-semibold px-4" to="/employer/jobs/new">
          <i className="bi bi-plus-circle me-2"></i>
          Post a job
        </Link>
      </div>

      {/* Error */}
      {error && (
        <div
          className="alert alert-danger alert-dismissible d-flex align-items-start gap-2 fade show"
          role="alert"
        >
          <i className="bi bi-exclamation-circle mt-1"></i>
          <span>{error}</span>
          <button
            type="button"
            className="btn-close"
            aria-label="Dismiss"
            onClick={() => setError("")}
          ></button>
        </div>
      )}

      {/* Stats */}
      {!loading && jobs.length > 0 && (
        <div className="row g-3 mb-4">
          {stats.map((s) => (
            <div className="col-12 col-sm-4" key={s.label}>
              <div className="card border-0 shadow-sm h-100">
                <div className="card-body d-flex align-items-center gap-3">
                  <span
                    className={`d-inline-flex align-items-center justify-content-center rounded-3 p-3 bg-${s.tone}-subtle text-${s.tone}`}
                  >
                    <i className={`bi ${s.icon} fs-4`}></i>
                  </span>
                  <div>
                    <div className="h3 fw-bold mb-0">{s.value}</div>
                    <div className="text-secondary small">{s.label}</div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Content */}
      {loading ? (
        <div className="d-flex flex-column gap-3" aria-busy="true" aria-label="Loading jobs">
          {[1, 2, 3].map((n) => (
            <div className="card border-0 shadow-sm" key={n}>
              <div className="card-body placeholder-glow p-4">
                <span className="placeholder placeholder-lg col-4 d-block mb-3 rounded"></span>
                <span className="placeholder col-3 d-block mb-3 rounded"></span>
                <span className="placeholder col-2 rounded"></span>
              </div>
            </div>
          ))}
        </div>
      ) : jobs.length === 0 ? (
        <div className="card border-0 shadow-sm text-center py-5">
          <div className="card-body">
            <i className="bi bi-clipboard-plus text-primary display-4"></i>
            <h2 className="h5 fw-bold mt-3">You haven't posted any jobs yet</h2>
            <p className="text-secondary">
              Post your first job to start receiving applications.
            </p>
            <Link to="/employer/jobs/new" className="btn btn-primary px-4">
              Post your first job
            </Link>
          </div>
        </div>
      ) : (
        <div className="d-flex flex-column gap-3">
          {jobs.map((job) => {
            const isOpen = job.status === "open";
            const count = job.applicantCount ?? 0;
            const busy = busyId === job._id;

            return (
              <article className="card border-0 shadow-sm" key={job._id}>
                <div className="card-body p-4">
                  <div className="row g-3 align-items-center">
                    {/* Info */}
                    <div className="col-lg-6">
                      <div className="d-flex flex-wrap align-items-center gap-2 mb-1">
                        <h2 className="h5 fw-bold mb-0">
                          <Link
                            to={`/jobs/${job._id}`}
                            className="text-body text-decoration-none"
                          >
                            {job.title}
                          </Link>
                        </h2>

                        <span
                          className={`badge rounded-pill ${
                            isOpen
                              ? "bg-success-subtle text-success-emphasis"
                              : "bg-secondary-subtle text-secondary-emphasis"
                          }`}
                        >
                          {isOpen ? "Open" : "Closed"}
                        </span>
                      </div>

                      <p className="text-secondary small mb-2">
                        <i className="bi bi-geo-alt me-1"></i>
                        {job.location}
                        <span className="mx-2">|</span>
                        <i className="bi bi-clock me-1"></i>
                        Posted {timeAgo(job.createdAt)}
                      </p>

                      <span className="badge rounded-pill text-bg-light border fw-medium">
                        <i className="bi bi-people me-1"></i>
                        {count} {count === 1 ? "applicant" : "applicants"}
                      </span>
                    </div>

                    {/* Actions */}
                    <div className="col-lg-6">
                      <div className="d-flex flex-wrap gap-2 justify-content-lg-end">
                        <Link
                          className="btn btn-primary btn-sm px-3"
                          to={`/employer/jobs/${job._id}/applicants`}
                        >
                          <i className="bi bi-people me-1"></i>
                          Applicants
                        </Link>

                        <Link
                          className="btn btn-outline-secondary btn-sm px-3"
                          to={`/employer/jobs/${job._id}/edit`}
                        >
                          <i className="bi bi-pencil me-1"></i>
                          Edit
                        </Link>

                        <button
                          type="button"
                          className="btn btn-outline-secondary btn-sm px-3"
                          onClick={() => toggleStatus(job)}
                          disabled={busy}
                        >
                          <i
                            className={`bi ${
                              isOpen ? "bi-lock" : "bi-unlock"
                            } me-1`}
                          ></i>
                          {isOpen ? "Close" : "Reopen"}
                        </button>

                        <button
                          type="button"
                          className="btn btn-outline-danger btn-sm px-3"
                          onClick={() => setJobToDelete(job)}
                          disabled={busy}
                        >
                          <i className="bi bi-trash me-1"></i>
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Delete confirmation modal */}
      {jobToDelete && (
        <>
          <div
            className="modal fade show d-block"
            tabIndex="-1"
            role="dialog"
            aria-modal="true"
            aria-labelledby="deleteJobTitle"
            onClick={(e) => {
              if (e.target === e.currentTarget && busyId === null) setJobToDelete(null);
            }}
          >
            <div className="modal-dialog modal-dialog-centered">
              <div className="modal-content border-0 shadow rounded-4">
                <div className="modal-body text-center p-4 p-md-5">
                  <span className="d-inline-flex align-items-center justify-content-center bg-danger-subtle text-danger rounded-circle p-3 mb-3">
                    <i className="bi bi-trash fs-3"></i>
                  </span>

                  <h2 className="h5 fw-bold" id="deleteJobTitle">
                    Delete this job?
                  </h2>

                  <p className="text-secondary mb-4">
                    "{jobToDelete.title}" and all its applications will be
                    deleted. This can't be undone.
                  </p>

                  <div className="d-flex gap-2 justify-content-center">
                    <button
                      type="button"
                      className="btn btn-outline-secondary px-4"
                      onClick={() => setJobToDelete(null)}
                      disabled={busyId !== null}
                    >
                      Cancel
                    </button>

                    <button
                      type="button"
                      className="btn btn-danger px-4"
                      onClick={confirmRemove}
                      disabled={busyId !== null}
                    >
                      {busyId !== null ? (
                        <>
                          <span
                            className="spinner-border spinner-border-sm me-2"
                            aria-hidden="true"
                          ></span>
                          Deleting…
                        </>
                      ) : (
                        "Delete job"
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="modal-backdrop fade show"></div>
        </>
      )}
    </div>
  );
}