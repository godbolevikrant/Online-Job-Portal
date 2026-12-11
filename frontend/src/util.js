export const JOB_TYPES = ["Full-time", "Part-time", "Contract", "Internship"];
export const WORK_MODES = ["On-site", "Hybrid", "Remote"];
export const CATEGORIES = [
  "Engineering", "Design", "Marketing", "Sales", "Finance",
  "Operations", "Healthcare", "Education", "Other",
];
export const EXPERIENCE = ["Entry level", "Mid level", "Senior"];
export const STATUSES = ["Applied", "Shortlisted", "Rejected", "Hired"];

export function formatSalary(job) {
  const { salaryMin, salaryMax, currency } = job;
  if (!salaryMin && !salaryMax) return null;
  const fmt = (n) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: currency || "INR",
      maximumFractionDigits: 0,
    }).format(n);
  if (salaryMin && salaryMax) return `${fmt(salaryMin)} to ${fmt(salaryMax)} a year`;
  return `${fmt(salaryMin || salaryMax)} a year`;
}

export function timeAgo(date) {
  const seconds = (Date.now() - new Date(date).getTime()) / 1000;
  const units = [
    [86400 * 30, "month"],
    [86400 * 7, "week"],
    [86400, "day"],
    [3600, "hour"],
    [60, "minute"],
  ];
  for (const [size, name] of units) {
    const n = Math.floor(seconds / size);
    if (n >= 1) return `${n} ${name}${n > 1 ? "s" : ""} ago`;
  }
  return "Just now";
}
