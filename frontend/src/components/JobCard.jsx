import { Link } from "react-router-dom";
import { formatSalary, timeAgo } from "../util.js";

export default function JobCard({ job }) {
  const salary = formatSalary(job);
  return (
    <article className="job-card">
      <div className="job-main">
        <h3><Link to={`/jobs/${job._id}`}>{job.title}</Link></h3>
        <p className="company">{job.company}</p>
        <p className="muted">{job.location}</p>
        <div className="chips">
          <span className="chip">{job.type}</span>
          <span className="chip">{job.workMode}</span>
          <span className="chip">{job.experience}</span>
        </div>
      </div>
      <div className="job-side">
        {salary && <p className="salary">{salary}</p>}
        <p className="muted small">{timeAgo(job.createdAt)}</p>
      </div>
    </article>
  );
}
