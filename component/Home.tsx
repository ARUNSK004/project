import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import axios from "axios";

type Job = {
  id: string;
  title: string;
  company: string;
  skills: string[];
  salary: string;
  location?: string;
  description?: string;
};

function Home() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchJobs = async () => {
      setLoading(true);
      try {
        const response = await axios.get("http://localhost:5000/api/v1/homepage-jobs");
        const raw = response.data;

        const arr = Array.isArray(raw) ? raw : Array.isArray(raw?.jobs) ? raw.jobs : [];

        const normalized: Job[] = arr.map((j: any) => ({
          id: String(j._id ?? j.id ?? ""),
          title: j.title ?? "Untitled",
          company:
            typeof j.company === "object"
              ? j.company.fullname ?? j.company.name ?? ""
              : j.company ?? "",
          skills: Array.isArray(j.skills) ? j.skills : [],
          salary: j.salary ?? "",
          location: j.location ?? "",
          description: j.description ?? "",
        }));

        setJobs(normalized.slice(0, 6));
      } catch (error) {
        console.error("Failed to fetch jobs:", error);
        setJobs([]);
      } finally {
        setLoading(false);
      }
    };

    fetchJobs();
  }, []);

  return (
    <div style={{ backgroundColor: "#FFFDF5" }}>
      {/* Hero section */}
      <div className="py-5" style={{ background: "#f6f7fb" }}>
        <div className="container text-center">
          <h2 className="fw-bold">
            Find Your <span style={{ color: "#FF5C35" }}>Dream Job</span> Now
          </h2>
          <p className="text-muted">50,000+ job openings for the sharpest minds.</p>
        </div>
      </div>

      {/* Featured Opportunities */}
      <div className="container my-5">
        <h4 className="mb-4">Featured Opportunities</h4>

        {loading ? (
          <div className="text-center py-5">Loading jobs...</div>
        ) : (
          <div className="row g-4">
            {jobs.map((job) => (
              <div className="col-12 col-md-6 col-lg-4" key={job.id}>
                <div
                  className="card h-100 shadow-sm border-0"
                  style={{
                    borderRadius: "12px",
                    transition: "transform 0.2s ease, box-shadow 0.2s ease",
                  }}
                >
                  <div className="card-body d-flex flex-column" style={{ padding: "1.5rem" }}>
                    <div className="mb-3">
                      <h5 className="card-title mb-1">{job.title}</h5>
                      <h6 className="text-muted mb-0" style={{ fontSize: 14 }}>
                        {job.company}
                      </h6>
                    </div>

                    <div className="mb-3">
                      <p
                        className="mb-0"
                        style={{
                          fontWeight: 700,
                          color: "#0ca02c",
                          fontSize: "15px",
                        }}
                      >
                        {job.salary}
                      </p>
                    </div>

                    <div className="mb-3" style={{ fontSize: 13, lineHeight: 1.5 }}>
                      <strong>Skills:</strong>{" "}
                      <span className="text-muted">{job.skills.join(", ")}</span>
                    </div>

                    <div
                      className="d-flex justify-content-between align-items-center border-top pt-3 mt-auto"
                      style={{ fontSize: 13 }}
                    >
                      <span className="text-secondary">
                        <i className="bi bi-geo-alt me-1"></i>
                        {job.location}
                      </span>
                      <Link
                        to="/login"
                        className="text-primary fw-semibold"
                        style={{ cursor: "pointer" }}
                      >
                        More info →
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* CTA Section */}
        <div className="row mt-5 g-4">
          <div className="col-12 col-md-6">
            <div className="p-4 border rounded shadow-sm h-100 d-flex flex-column justify-content-between">
              <div>
                <h5>Are you a Job Seeker?</h5>
                <p className="text-muted">
                  Create your profile, take the personality test, and find matching jobs instantly.
                </p>
              </div>
              <div className="mt-3">
                <Link
                  to="/signup-jobseeker"
                  className="btn"
                  style={{ backgroundColor: "#FF5C35", color: "#fff" }}
                >
                  Start Searching
                </Link>
              </div>
            </div>
          </div>

          <div className="col-12 col-md-6">
            <div className="p-4 border rounded shadow-sm h-100 d-flex flex-column justify-content-between">
              <div>
                <h5>Are you an Employer?</h5>
                <p className="text-muted">
                  Post unlimited jobs and find candidates based on skills and personality fit.
                </p>
              </div>
              <div className="mt-3">
                <Link
                  to="/signup-employee"
                  className="btn"
                  style={{ backgroundColor: "#5B3BFF", color: "#fff" }}
                >
                  Post a Job
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ---------- FOOTER ---------- */}
      <footer
        className="mt-5 text-white pt-5 pb-3"
        style={{ backgroundColor: "#1f1f1f" }}
      >
        <div className="container">
          <div className="row gy-4">
            <div className="col-md-4">
              <h5 className="fw-bold mb-3" style={{ color: "#FF5C35" }}>
                JobNest
              </h5>
              <p className="text-light small">
                Your trusted platform to connect talented professionals with the right opportunities.
              </p>
            </div>

            <div className="col-md-4">
              <h6 className="fw-semibold mb-3">Quick Links</h6>
              <ul className="list-unstyled small">
                <li>
                  <Link to="/" className="text-light text-decoration-none">
                    Home
                  </Link>
                </li>
                <li>
                  <Link to="/jobs" className="text-light text-decoration-none">
                    Browse Jobs
                  </Link>
                </li>
                <li>
                  <Link to="/companies" className="text-light text-decoration-none">
                    Companies
                  </Link>
                </li>
                <li>
                  <Link to="/login" className="text-light text-decoration-none">
                    Login / Signup
                  </Link>
                </li>
              </ul>
            </div>

            <div className="col-md-4">
              <h6 className="fw-semibold mb-3">Connect With Us</h6>
              <div className="d-flex gap-3 fs-5">
                <a href="#" className="text-light"><i className="bi bi-facebook"></i></a>
                <a href="#" className="text-light"><i className="bi bi-twitter"></i></a>
                <a href="#" className="text-light"><i className="bi bi-linkedin"></i></a>
                <a href="#" className="text-light"><i className="bi bi-instagram"></i></a>
              </div>
            </div>
          </div>

          <hr className="border-secondary my-4" />
          <p className="text-center text-light small mb-0">
            © {new Date().getFullYear()} JobNest. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}

export default Home;
