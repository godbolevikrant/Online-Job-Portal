
import { useEffect, useState } from "react";
import { Link, useParams, useLocation } from "react-router-dom";
import { api } from "../api.js";
import { useAuth } from "../AuthContext.jsx";
import { formatSalary, timeAgo } from "../util.js";

function ApplyForm({ jobId, onApplied }) {
  const [coverLetter, setCoverLetter] = useState("");
  const [resume, setResume] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  const submit = async (e) => {
    e.preventDefault();

    setError("");
    setFieldErrors({});

    if (!resume) {
      setFieldErrors({
        resume: "Please upload your resume.",
      });
      return;
    }

    const allowedTypes = [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];

    const allowedExtensions = /\.(pdf|doc|docx)$/i;

    if (
      !allowedTypes.includes(resume.type) ||
      !allowedExtensions.test(resume.name)
    ) {
      setFieldErrors({
        resume: "Only PDF, DOC and DOCX files are allowed.",
      });
      return;
    }

    if (resume.size > 5 * 1024 * 1024) {
      setFieldErrors({
        resume: "Resume size must be less than 5 MB.",
      });
      return;
    }

    const formData = new FormData();
    formData.append("coverLetter", coverLetter);
    formData.append("resume", resume);

    setBusy(true);

    try {
      await api(`/applications/job/${jobId}`, {
        method: "POST",
        form: formData,
      });

      onApplied();
    } catch (err) {
      setError(err.message || "Application submission failed.");
      setFieldErrors(err.errors || {});
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="card border-0 shadow-sm rounded-4 mt-4">

      <div className="card-header bg-white border-0 p-4">
        <h4 className="fw-bold mb-1">
          <i className="bi bi-send me-2 text-primary"></i>
          Apply for this Job
        </h4>

        <p className="text-muted small mb-0">
          Submit your resume and introduce yourself to the employer.
        </p>
      </div>

      <div className="card-body p-4 pt-0">

        <form onSubmit={submit} noValidate>

          {/* Resume Upload */}
          <div className="mb-4">

            <label htmlFor="resume" className="form-label fw-semibold">
              Upload Resume <span className="text-danger">*</span>
            </label>

            <input
              id="resume"
              type="file"
              className={`form-control ${
                fieldErrors.resume ? "is-invalid" : ""
              }`}
              accept=".pdf,.doc,.docx"
              onChange={(e) => {
                setResume(e.target.files?.[0] || null);
                setFieldErrors((prev) => ({
                  ...prev,
                  resume: "",
                }));
              }}
            />

            <div className="form-text">
              Supported formats: PDF, DOC, DOCX. Maximum size: 5 MB.
            </div>

            {fieldErrors.resume && (
              <div className="invalid-feedback d-block">
                {fieldErrors.resume}
              </div>
            )}

          </div>

          {/* Cover Letter */}
          <div className="mb-4">

            <label htmlFor="cover" className="form-label fw-semibold">
              Cover Letter
              <span className="text-muted fw-normal"> (Optional)</span>
            </label>

            <textarea
              id="cover"
              rows="6"
              maxLength={3000}
              className={`form-control ${
                fieldErrors.coverLetter ? "is-invalid" : ""
              }`}
              placeholder="Tell the employer why you are a good fit for this position..."
              value={coverLetter}
              onChange={(e) => setCoverLetter(e.target.value)}
            />

            <div className="form-text text-end">
              {coverLetter.length}/3000 characters
            </div>

            {fieldErrors.coverLetter && (
              <div className="invalid-feedback d-block">
                {fieldErrors.coverLetter}
              </div>
            )}

          </div>

          {error && (
            <div className="alert alert-danger">
              <i className="bi bi-exclamation-circle me-2"></i>
              {error}
            </div>
          )}

          <button
            type="submit"
            className="btn btn-primary px-4 py-2"
            disabled={busy}
          >
            {busy ? (
              <>
                <span className="spinner-border spinner-border-sm me-2"></span>
                Submitting...
              </>
            ) : (
              <>
                <i className="bi bi-send me-2"></i>
                Submit Application
              </>
            )}
          </button>

        </form>

      </div>
    </div>
  );
}

export default function JobDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const location = useLocation();

  const [state, setState] = useState(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;

    setState(null);
    setError("");

    api(`/jobs/${id}`)
      .then((data) => {
        if (active) setState(data);
      })
      .catch((err) => {
        if (active) setError(err.message);
      });

    return () => {
      active = false;
    };
  }, [id, user?._id]);

  const toggleSave = async () => {
    if (saving) return;

    setSaving(true);
    setError("");

    try {
      const { saved } = await api(`/jobs/${id}/save`, {
        method: "POST",
      });

      setState((prev) => ({
        ...prev,
        isSaved: saved,
      }));
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (error && !state) {
    return (
      <div className="container py-5">
        <div className="alert alert-danger">
          <i className="bi bi-exclamation-triangle me-2"></i>
          {error}
        </div>

        <Link to="/jobs" className="btn btn-outline-primary">
          Back to Jobs
        </Link>
      </div>
    );
  }

  if (!state) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-primary"></div>
        <p className="text-muted mt-3">
          Loading job details...
        </p>
      </div>
    );
  }

  const { job, hasApplied, isSaved } = state;

  const salary = formatSalary(job);
  const closed = job.status !== "open";

  return (
    <div className="container-fluid px-3 px-md-5 py-5">

      {/* Back Navigation */}
      <div className="mb-4">
        <Link
          to="/jobs"
          className="text-decoration-none text-muted"
        >
          <i className="bi bi-arrow-left me-2"></i>
          Back to all jobs
        </Link>
      </div>

      {/* Job Header */}
      <div className="card border-0 shadow-sm rounded-4 mb-4">

        <div className="card-body p-4 p-md-5">

          <div className="d-flex flex-column flex-md-row justify-content-between gap-4">

            <div className="flex-grow-1">

              <span className={`badge mb-3 ${
                closed ? "bg-secondary" : "bg-success-subtle text-success"
              }`}>
                {closed ? "Position Closed" : "Currently Hiring"}
              </span>

              <h1 className="fw-bold mb-3">
                {job.title}
              </h1>

              <h5 className="text-primary mb-3">
                <i className="bi bi-building me-2"></i>
                {job.company}
              </h5>

              <div className="d-flex flex-wrap gap-3 text-muted mb-3">

                <span>
                  <i className="bi bi-geo-alt me-2"></i>
                  {job.location}
                </span>

                <span>
                  <i className="bi bi-clock me-2"></i>
                  Posted {timeAgo(job.createdAt)}
                </span>

              </div>

              <div className="d-flex flex-wrap gap-2">

                <span className="badge bg-primary-subtle text-primary p-2">
                  <i className="bi bi-briefcase me-1"></i>
                  {job.type}
                </span>

                <span className="badge bg-info-subtle text-info p-2">
                  <i className="bi bi-laptop me-1"></i>
                  {job.workMode}
                </span>

                <span className="badge bg-warning-subtle text-warning p-2">
                  <i className="bi bi-person-workspace me-1"></i>
                  {job.experience}
                </span>

                <span className="badge bg-secondary-subtle text-secondary p-2">
                  {job.category}
                </span>

              </div>

            </div>

            <div className="text-md-end">

              {salary && (
                <div className="mb-3">
                  <p className="text-muted small mb-1">
                    Annual Salary
                  </p>

                  <h4 className="fw-bold text-success">
                    {salary}
                  </h4>
                </div>
              )}

              {user && user.role === "seeker" && !closed && (
                <button
                  type="button"
                  className={`btn ${
                    isSaved
                      ? "btn-outline-danger"
                      : "btn-outline-primary"
                  }`}
                  onClick={toggleSave}
                  disabled={saving}
                >
                  {saving ? (
                    <span className="spinner-border spinner-border-sm me-2"></span>
                  ) : (
                    <i className={`bi ${
                      isSaved ? "bi-bookmark-check-fill" : "bi-bookmark"
                    } me-2`}></i>
                  )}

                  {isSaved ? "Remove Saved Job" : "Save Job"}
                </button>
              )}

            </div>

          </div>

        </div>
      </div>

      {/* Job Description and Details */}
      <div className="row g-4">

        <div className="col-12 col-lg-8">

          {/* About Job */}
          <div className="card border-0 shadow-sm rounded-4 mb-4">

            <div className="card-body p-4">

              <h4 className="fw-bold mb-3">
                <i className="bi bi-file-text me-2 text-primary"></i>
                About the Role
              </h4>

              <p className="text-muted lh-lg mb-0 text-break" style={{ whiteSpace: "pre-wrap" }}>
                {job.description}
              </p>

            </div>
          </div>

          {/* Skills */}
          {job.skills?.length > 0 && (
            <div className="card border-0 shadow-sm rounded-4 mb-4">

              <div className="card-body p-4">

                <h4 className="fw-bold mb-3">
                  <i className="bi bi-tools me-2 text-primary"></i>
                  Required Skills
                </h4>

                <div className="d-flex flex-wrap gap-2">

                  {job.skills.map((skill) => (
                    <span
                      key={skill}
                      className="badge bg-primary-subtle text-primary p-2"
                    >
                      {skill}
                    </span>
                  ))}

                </div>

              </div>
            </div>
          )}

          {/* Application Section */}
          {error && (
            <div className="alert alert-danger">
              {error}
            </div>
          )}

          {closed ? (

            <div className="alert alert-secondary">
              <i className="bi bi-lock me-2"></i>
              This job is closed and no longer accepts applications.
            </div>

          ) : !user ? (

            <div className="card border-0 shadow-sm rounded-4">
              <div className="card-body p-4 text-center">

                <i className="bi bi-person-circle display-4 text-primary"></i>

                <h5 className="fw-bold mt-3">
                  Interested in this opportunity?
                </h5>

                <p className="text-muted">
                  Log in or create an account to apply for this job.
                </p>

                <div className="d-flex justify-content-center flex-wrap gap-2">

                  <Link
                    to="/login"
                    state={{ from: location.pathname }}
                    className="btn btn-primary"
                  >
                    Log In
                  </Link>

                  <Link
                    to="/register"
                    className="btn btn-outline-primary"
                  >
                    Create Account
                  </Link>

                </div>

              </div>
            </div>

          ) : user.role === "employer" ? (

            <div className="alert alert-info">
              <i className="bi bi-info-circle me-2"></i>
              Employer accounts cannot apply for jobs.
            </div>

          ) : hasApplied ? (

            <div className="alert alert-success">
              <i className="bi bi-check-circle-fill me-2"></i>

              <strong>Application Submitted!</strong>

              <p className="mb-0 mt-2">
                You have already applied for this job.

                <Link to="/dashboard" className="ms-1">
                  Track your application
                </Link>
              </p>
            </div>

          ) : (

            <ApplyForm
              jobId={job._id}
              onApplied={() =>
                setState((prev) => ({
                  ...prev,
                  hasApplied: true,
                }))
              }
            />

          )}

        </div>

        {/* Job Overview Sidebar */}
        <div className="col-12 col-lg-4">

          <div className="card border-0 shadow-sm rounded-4">

            <div className="card-body p-4">

              <h5 className="fw-bold mb-4">
                Job Overview
              </h5>

              <div className="mb-4">
                <p className="text-muted small mb-1">
                  Job Title
                </p>
                <h6 className="fw-semibold">{job.title}</h6>
              </div>

              <div className="mb-4">
                <p className="text-muted small mb-1">
                  Company
                </p>
                <h6 className="fw-semibold">{job.company}</h6>
              </div>

              <div className="mb-4">
                <p className="text-muted small mb-1">
                  Location
                </p>
                <h6 className="fw-semibold">{job.location}</h6>
              </div>

              <div className="mb-4">
                <p className="text-muted small mb-1">
                  Experience
                </p>
                <h6 className="fw-semibold">{job.experience}</h6>
              </div>

              <div className="mb-4">
                <p className="text-muted small mb-1">
                  Employment Type
                </p>
                <h6 className="fw-semibold">{job.type}</h6>
              </div>

              <div className="mb-0">
                <p className="text-muted small mb-1">
                  Work Mode
                </p>
                <h6 className="fw-semibold">{job.workMode}</h6>
              </div>

            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
