
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { api } from "../api.js";

import {
  JOB_TYPES,
  WORK_MODES,
  CATEGORIES,
  EXPERIENCE,
} from "../util.js";

const empty = {
  title: "",
  company: "",
  location: "",
  type: "Full-time",
  workMode: "On-site",
  category: "Engineering",
  experience: "Entry level",
  salaryMin: "",
  salaryMax: "",
  skills: "",
  description: "",
};

function Field({ name, label, error, required, children }) {
  return (
    <div className="mb-3">
      <label htmlFor={name} className="form-label fw-semibold">
        {label}
        {required && <span className="text-danger"> *</span>}
      </label>

      {children}

      {error && (
        <div className="text-danger small mt-1">
          {error}
        </div>
      )}
    </div>
  );
}

export default function JobForm() {
  const { id } = useParams();
  const editing = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(editing);

  useEffect(() => {
    if (!editing) return;

    let active = true;

    api(`/jobs/${id}`)
      .then(({ job }) => {
        if (!active) return;

        setForm({
          ...empty,
          ...job,
          salaryMin: job.salaryMin ?? "",
          salaryMax: job.salaryMax ?? "",
          skills: (job.skills || []).join(", "),
        });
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
  }, [id, editing]);

  const change = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: "",
    }));

    setError("");
  };

  const validate = () => {
    const newErrors = {};

    if (!form.title.trim())
      newErrors.title = "Job title is required.";

    if (!form.location.trim())
      newErrors.location = "Location is required.";

    if (
      form.salaryMin !== "" &&
      Number(form.salaryMin) < 0
    ) {
      newErrors.salaryMin = "Salary cannot be negative.";
    }

    if (
      form.salaryMax !== "" &&
      Number(form.salaryMax) < 0
    ) {
      newErrors.salaryMax = "Salary cannot be negative.";
    }

    if (
      form.salaryMin !== "" &&
      form.salaryMax !== "" &&
      Number(form.salaryMin) > Number(form.salaryMax)
    ) {
      newErrors.salaryMax =
        "Maximum salary must be greater than minimum salary.";
    }

    if (!form.description.trim())
      newErrors.description = "Job description is required.";

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const submit = async (e) => {
    e.preventDefault();

    if (busy) return;

    setError("");

    if (!validate()) return;

    setBusy(true);

    const body = {
      ...form,
      title: form.title.trim(),
      company: form.company.trim(),
      location: form.location.trim(),
      description: form.description.trim(),

      salaryMin:
        form.salaryMin === ""
          ? undefined
          : Number(form.salaryMin),

      salaryMax:
        form.salaryMax === ""
          ? undefined
          : Number(form.salaryMax),

      skills: form.skills
        .split(",")
        .map((skill) => skill.trim())
        .filter(Boolean),
    };

    try {
      await api(editing ? `/jobs/${id}` : "/jobs", {
        method: editing ? "PUT" : "POST",
        body,
      });

      navigate("/employer");
    } catch (err) {
      setError(err.message || "Something went wrong.");
      setErrors(err.errors || {});
    } finally {
      setBusy(false);
    }
  };

  const select = (name, options) => (
    <select
      id={name}
      name={name}
      className="form-select"
      value={form[name]}
      onChange={change}
    >
      {options.map((option) => (
        <option key={option} value={option}>
          {option}
        </option>
      ))}
    </select>
  );

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <p className="text-muted mt-3">Loading job details...</p>
      </div>
    );
  }

  return (
    <div className="container-fluid py-5 px-3 px-md-5">

      <div className="row justify-content-center">
        <div className="col-12 col-xl-10">

          {/* Page Heading */}
          <div className="mb-4">
            <span className="badge bg-primary-subtle text-primary mb-2">
              EMPLOYER DASHBOARD
            </span>

            <h2 className="fw-bold">
              {editing ? "Edit Job" : "Post a New Job"}
            </h2>

            <p className="text-muted">
              {editing
                ? "Update your job details and manage your listing."
                : "Find the right talent by publishing your job opportunity."}
            </p>
          </div>

          {/* Job Form */}
          <div className="card border-0 shadow-sm rounded-4">
            <div className="card-body p-3 p-md-5">

              <form onSubmit={submit} noValidate>

                {/* Basic Information */}
                <div className="mb-4">
                  <h5 className="fw-bold mb-1">
                    <i className="bi bi-briefcase me-2 text-primary"></i>
                    Basic Information
                  </h5>

                  <p className="text-muted small">
                    Enter the basic details about the job.
                  </p>
                </div>

                <div className="row">

                  <div className="col-md-6">
                    <Field
                      name="title"
                      label="Job Title"
                      required
                      error={errors.title}
                    >
                      <input
                        id="title"
                        name="title"
                        className="form-control"
                        placeholder="e.g. Frontend Developer"
                        value={form.title}
                        onChange={change}
                        aria-invalid={!!errors.title}
                      />
                    </Field>
                  </div>

                  <div className="col-md-6">
                    <Field
                      name="company"
                      label="Company Name"
                      error={errors.company}
                    >
                      <input
                        id="company"
                        name="company"
                        className="form-control"
                        placeholder="Enter company name"
                        value={form.company}
                        onChange={change}
                      />
                    </Field>
                  </div>

                  <div className="col-md-6">
                    <Field
                      name="location"
                      label="Location"
                      required
                      error={errors.location}
                    >
                      <input
                        id="location"
                        name="location"
                        className="form-control"
                        placeholder="e.g. Pune, Maharashtra"
                        value={form.location}
                        onChange={change}
                        aria-invalid={!!errors.location}
                      />
                    </Field>
                  </div>

                  <div className="col-md-6">
                    <Field name="type" label="Job Type" error={errors.type}>
                      {select("type", JOB_TYPES)}
                    </Field>
                  </div>

                  <div className="col-md-6">
                    <Field
                      name="workMode"
                      label="Work Mode"
                      error={errors.workMode}
                    >
                      {select("workMode", WORK_MODES)}
                    </Field>
                  </div>

                  <div className="col-md-6">
                    <Field
                      name="category"
                      label="Job Category"
                      error={errors.category}
                    >
                      {select("category", CATEGORIES)}
                    </Field>
                  </div>

                  <div className="col-md-6">
                    <Field
                      name="experience"
                      label="Experience Level"
                      error={errors.experience}
                    >
                      {select("experience", EXPERIENCE)}
                    </Field>
                  </div>

                </div>

                <hr className="my-4" />

                {/* Salary Information */}
                <div className="mb-4">
                  <h5 className="fw-bold mb-1">
                    <i className="bi bi-currency-rupee me-2 text-primary"></i>
                    Salary Information
                  </h5>

                  <p className="text-muted small">
                    Enter the expected annual salary in INR.
                  </p>
                </div>

                <div className="row">

                  <div className="col-md-6">
                    <Field
                      name="salaryMin"
                      label="Minimum Salary (₹ / Year)"
                      error={errors.salaryMin}
                    >
                      <input
                        id="salaryMin"
                        name="salaryMin"
                        type="number"
                        min="0"
                        className="form-control"
                        placeholder="e.g. 300000"
                        value={form.salaryMin}
                        onChange={change}
                      />
                    </Field>
                  </div>

                  <div className="col-md-6">
                    <Field
                      name="salaryMax"
                      label="Maximum Salary (₹ / Year)"
                      error={errors.salaryMax}
                    >
                      <input
                        id="salaryMax"
                        name="salaryMax"
                        type="number"
                        min="0"
                        className="form-control"
                        placeholder="e.g. 600000"
                        value={form.salaryMax}
                        onChange={change}
                      />
                    </Field>
                  </div>

                </div>

                <hr className="my-4" />

                {/* Requirements */}
                <div className="mb-4">
                  <h5 className="fw-bold mb-1">
                    <i className="bi bi-list-check me-2 text-primary"></i>
                    Job Requirements
                  </h5>

                  <p className="text-muted small">
                    Add skills and describe the job responsibilities.
                  </p>
                </div>

                <Field
                  name="skills"
                  label="Required Skills"
                  error={errors.skills}
                >
                  <input
                    id="skills"
                    name="skills"
                    className="form-control"
                    placeholder="React, Node.js, MongoDB, JavaScript"
                    value={form.skills}
                    onChange={change}
                  />

                  <small className="text-muted">
                    Separate skills using commas.
                  </small>
                </Field>

                <Field
                  name="description"
                  label="Job Description"
                  required
                  error={errors.description}
                >
                  <textarea
                    id="description"
                    name="description"
                    rows="8"
                    className="form-control"
                    placeholder="Describe the role, responsibilities, qualifications and benefits..."
                    value={form.description}
                    onChange={change}
                    aria-invalid={!!errors.description}
                  />
                </Field>

                {/* Error Message */}
                {error && (
                  <div className="alert alert-danger" role="alert">
                    <i className="bi bi-exclamation-circle me-2"></i>
                    {error}
                  </div>
                )}

                {/* Buttons */}
                <div className="d-flex flex-column flex-sm-row gap-3 mt-4">

                  <button
                    type="submit"
                    className="btn btn-primary px-4 py-2"
                    disabled={busy}
                  >
                    {busy ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2"></span>
                        Saving...
                      </>
                    ) : (
                      <>
                        <i className="bi bi-check-circle me-2"></i>
                        {editing ? "Save Changes" : "Publish Job"}
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    className="btn btn-outline-secondary px-4 py-2"
                    disabled={busy}
                    onClick={() => navigate("/employer")}
                  >
                    Cancel
                  </button>

                </div>

                <p className="text-muted small mt-4 mb-0">
                  <span className="text-danger">*</span> Required fields
                </p>

              </form>

            </div>
          </div>

        </div>
      </div>

    </div>
  );
}
