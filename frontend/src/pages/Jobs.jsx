import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { api } from "../api.js";
import JobCard from "../components/JobCard.jsx";
import {
  JOB_TYPES,
  WORK_MODES,
  CATEGORIES,
  EXPERIENCE
} from "../util.js";

const FILTER_LABELS = {
  q: "Search",
  location: "Location",
  type: "Type",
  workMode: "Work mode",
  category: "Category",
  experience: "Experience",
  sort: "Sort"
};

function Select({ id, label, value, options, onChange }) {
  return (
    <div className="mb-3">
      <label htmlFor={id} className="form-label small fw-semibold mb-1">
        {label}
      </label>
      <select
        id={id}
        className="form-select"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        <option value="">Any</option>
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    </div>
  );
}

export default function Jobs() {
  const [params, setParams] = useSearchParams();

  const [q, setQ] = useState(params.get("q") || "");
  const [location, setLocation] = useState(params.get("location") || "");
  const [showFilters, setShowFilters] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  const [data, setData] = useState({
    jobs: [],
    total: 0,
    page: 1,
    pages: 1
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Keep the search boxes in sync when the URL changes from elsewhere
  // (for example a category link on the home page).
  useEffect(() => {
    setQ(params.get("q") || "");
    setLocation(params.get("location") || "");
  }, [params]);

  useEffect(() => {
    let active = true;

    setLoading(true);
    setError("");

    api(`/jobs?${params.toString()}`)
      .then((response) => {
        if (!active) return;

        // Handle different API response structures
        const jobs = Array.isArray(response)
          ? response
          : Array.isArray(response?.jobs)
          ? response.jobs
          : [];

        setData({
          jobs,
          total: response?.total ?? jobs.length,
          page: response?.page ?? 1,
          pages: response?.pages ?? 1
        });
      })
      .catch((e) => {
        if (!active) return;

        console.error("Jobs API error:", e);
        setError(e.message || "Failed to load jobs.");

        setData({
          jobs: [],
          total: 0,
          page: 1,
          pages: 1
        });
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [params, reloadKey]);

  // Update filters and reset pagination
  const update = (patch) => {
    const next = new URLSearchParams(params);

    Object.entries(patch).forEach(([key, value]) => {
      if (value) {
        next.set(key, value);
      } else {
        next.delete(key);
      }
    });

    if (!("page" in patch)) {
      next.delete("page");
    }

    setParams(next);
  };

  const goToPage = (page) => {
    update({ page: String(page) });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const onSearch = (e) => {
    e.preventDefault();

    update({
      q: q.trim(),
      location: location.trim()
    });
  };

  const clearAll = () => {
    setQ("");
    setLocation("");
    setParams({});
  };

  const activeFilters = Object.keys(FILTER_LABELS)
    .filter((key) => params.get(key))
    .map((key) => ({
      key,
      label:
        key === "sort"
          ? "Highest salary"
          : `${FILTER_LABELS[key]}: ${params.get(key)}`
    }));

  const filterCount = activeFilters.filter((f) => f.key !== "sort").length;

  return (
    <>
      {/* ============ HEADER + SEARCH ============ */}
      <section className="bg-body-tertiary border-bottom">
        <div className="container py-4 py-lg-5">
          <h1 className="fw-bold mb-1">Browse jobs</h1>
          <p className="text-secondary mb-4">
            Search by title, skill or company, then narrow down with filters.
          </p>

          <form
            onSubmit={onSearch}
            className="bg-body rounded-4 shadow-sm border p-2"
            role="search"
          >
            <div className="row g-2 align-items-center">
              <div className="col-12 col-lg">
                <div className="input-group">
                  <span className="input-group-text bg-transparent border-0 ps-3">
                    <i className="bi bi-search text-primary"></i>
                  </span>
                  <input
                    className="form-control border-0 shadow-none py-2"
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    placeholder="Job title, skill or company"
                    aria-label="Job title, skill or company"
                  />
                </div>
              </div>

              <div className="col-auto d-none d-lg-block">
                <div className="vr h-100 opacity-25"></div>
              </div>

              <div className="col-12 col-lg">
                <div className="input-group">
                  <span className="input-group-text bg-transparent border-0 ps-3">
                    <i className="bi bi-geo-alt text-primary"></i>
                  </span>
                  <input
                    className="form-control border-0 shadow-none py-2"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="City or remote"
                    aria-label="Location"
                  />
                </div>
              </div>

              <div className="col-12 col-lg-auto">
                <button
                  className="btn btn-primary w-100 px-4 py-2 fw-semibold"
                  type="submit"
                >
                  Search
                </button>
              </div>
            </div>
          </form>
        </div>
      </section>

      <div className="container py-4 py-lg-5">
        <div className="row g-4">
          {/* ============ FILTERS ============ */}
          <aside className="col-lg-3">
            <button
              type="button"
              className="btn btn-outline-secondary w-100 d-lg-none mb-3"
              onClick={() => setShowFilters((v) => !v)}
              aria-expanded={showFilters}
              aria-controls="jobFilters"
            >
              <i className="bi bi-sliders me-2"></i>
              Filters
              {filterCount > 0 && (
                <span className="badge text-bg-primary rounded-pill ms-2">
                  {filterCount}
                </span>
              )}
            </button>

            <div
              id="jobFilters"
              className={`card border-0 shadow-sm rounded-4 ${
                showFilters ? "" : "d-none"
              } d-lg-block`}
            >
              <div className="card-body p-4">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <h2 className="h6 fw-bold mb-0">
                    <i className="bi bi-sliders me-2"></i>
                    Filters
                  </h2>

                  <button
                    className="btn btn-link btn-sm text-decoration-none p-0"
                    type="button"
                    onClick={clearAll}
                  >
                    Clear all
                  </button>
                </div>

                <Select
                  id="filter-type"
                  label="Job type"
                  value={params.get("type") || ""}
                  options={JOB_TYPES}
                  onChange={(v) => update({ type: v })}
                />

                <Select
                  id="filter-workMode"
                  label="Work mode"
                  value={params.get("workMode") || ""}
                  options={WORK_MODES}
                  onChange={(v) => update({ workMode: v })}
                />

                <Select
                  id="filter-category"
                  label="Category"
                  value={params.get("category") || ""}
                  options={CATEGORIES}
                  onChange={(v) => update({ category: v })}
                />

                <Select
                  id="filter-experience"
                  label="Experience"
                  value={params.get("experience") || ""}
                  options={EXPERIENCE}
                  onChange={(v) => update({ experience: v })}
                />
              </div>
            </div>
          </aside>

          {/* ============ RESULTS ============ */}
          <section className="col-lg-9">
            {/* Results bar */}
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-3">
              <p className="mb-0 fw-semibold" aria-live="polite">
                {loading
                  ? "Searching…"
                  : `${data.total} ${data.total === 1 ? "job" : "jobs"} found`}
              </p>

              <div className="d-flex align-items-center gap-2">
                <label
                  htmlFor="sortBy"
                  className="small text-secondary text-nowrap"
                >
                  Sort by
                </label>
                <select
                  id="sortBy"
                  className="form-select form-select-sm w-auto"
                  value={params.get("sort") || ""}
                  onChange={(e) => update({ sort: e.target.value })}
                >
                  <option value="">Newest</option>
                  <option value="salary">Highest salary</option>
                </select>
              </div>
            </div>

            {/* Active filter chips */}
            {activeFilters.length > 0 && (
              <div className="d-flex flex-wrap gap-2 mb-3">
                {activeFilters.map((f) => (
                  <span
                    key={f.key}
                    className="badge rounded-pill text-bg-primary-subtle text-primary-emphasis border border-primary-subtle d-inline-flex align-items-center gap-2 px-3 py-2 fw-medium"
                  >
                    {f.label}
                    <button
                      type="button"
                      className="btn-close btn-close-sm"
                      aria-label={`Remove ${f.label}`}
                      onClick={() => {
                        if (f.key === "q") setQ("");
                        if (f.key === "location") setLocation("");
                        update({ [f.key]: "" });
                      }}
                    ></button>
                  </span>
                ))}
              </div>
            )}

            {/* Error */}
            {error && (
              <div
                className="alert alert-danger d-flex flex-wrap align-items-center justify-content-between gap-3"
                role="alert"
              >
                <span>
                  <i className="bi bi-exclamation-triangle me-2"></i>
                  {error}
                </span>
                <button
                  type="button"
                  className="btn btn-sm btn-danger"
                  onClick={() => setReloadKey((k) => k + 1)}
                >
                  Try again
                </button>
              </div>
            )}

            {/* Results */}
            {loading ? (
              <div
                className="d-flex flex-column gap-3"
                aria-busy="true"
                aria-label="Loading jobs"
              >
                {[1, 2, 3, 4].map((n) => (
                  <div className="card border-0 shadow-sm" key={n}>
                    <div className="card-body placeholder-glow p-4">
                      <span className="placeholder placeholder-lg col-5 d-block mb-3 rounded"></span>
                      <span className="placeholder col-3 d-block mb-3 rounded"></span>
                      <span className="placeholder col-12 d-block mb-2 rounded"></span>
                      <span className="placeholder col-8 d-block rounded"></span>
                    </div>
                  </div>
                ))}
              </div>
            ) : data.jobs.length === 0 ? (
              !error && (
                <div className="card border-0 shadow-sm text-center py-5">
                  <div className="card-body">
                    <i className="bi bi-search text-primary display-4"></i>
                    <h2 className="h5 fw-bold mt-3">No jobs match your search</h2>
                    <p className="text-secondary">
                      Try fewer filters or a different keyword.
                    </p>
                    <button
                      type="button"
                      className="btn btn-outline-primary"
                      onClick={clearAll}
                    >
                      Clear all filters
                    </button>
                  </div>
                </div>
              )
            ) : (
              <>
                <div className="d-flex flex-column gap-3">
                  {data.jobs.map((job) => (
                    <JobCard key={job._id} job={job} />
                  ))}
                </div>

                {/* Pagination */}
                {data.pages > 1 && (
                  <nav className="mt-4" aria-label="Job results pages">
                    <ul className="pagination justify-content-center align-items-center mb-0">
                      <li
                        className={`page-item ${data.page <= 1 ? "disabled" : ""}`}
                      >
                        <button
                          type="button"
                          className="page-link"
                          disabled={data.page <= 1}
                          onClick={() => goToPage(data.page - 1)}
                        >
                          <i className="bi bi-chevron-left me-1"></i>
                          Previous
                        </button>
                      </li>

                      <li className="page-item disabled">
                        <span className="page-link border-0 bg-transparent text-secondary">
                          Page {data.page} of {data.pages}
                        </span>
                      </li>

                      <li
                        className={`page-item ${
                          data.page >= data.pages ? "disabled" : ""
                        }`}
                      >
                        <button
                          type="button"
                          className="page-link"
                          disabled={data.page >= data.pages}
                          onClick={() => goToPage(data.page + 1)}
                        >
                          Next
                          <i className="bi bi-chevron-right ms-1"></i>
                        </button>
                      </li>
                    </ul>
                  </nav>
                )}
              </>
            )}
          </section>
        </div>
      </div>
    </>
  );
}