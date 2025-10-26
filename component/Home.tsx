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
        const response = await axios.get<Job[]>("http://localhost:5000/Home");
        if(response.status!==200){
          throw new Error("Non-200 response");
        }
        setJobs(response.data);
      } catch (error) {
        console.error("Failed to fetch jobs:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchJobs();
  }, []);

  return (
    <div style={{ backgroundColor: "#FFFDF5"}}>
      <div className="py-5" style={{ background: "#f6f7fb" }}>
        <div className="container text-center">
          <h2 className="fw-bold">
            Find Your <span style={{ color: "#FF5C35" }}>Dream Job</span> Now
          </h2>
          <p className="text-muted">50,000+ job openings for the sharpest minds.</p>
        </div>
      </div>
      <div className="container my-5" >
        <h4 className="mb-4">Featured Opportunities</h4>

        {loading ? (
          <div className="text-center py-5">Loading jobs...</div>
        ) : (
          <div className="row g-4">
            {jobs.map((job) => (
              <div className="col-12 col-md-6 col-lg-4" key={job.id}>
                <div className="card h-100 shadow-sm">
                  <div className="card-body d-flex flex-column">
                    <h5 className="card-title">{job.title}</h5>
                    <h6 className="text-muted" style={{ fontSize: 14 }}>
                      {job.company}
                    </h6>
                    <p
                      className="mt-2 mb-1"
                      style={{ fontWeight: 700, color: "#0ca02c" }}
                    >
                      {job.salary}
                    </p>
                    <div className="mb-3" style={{ fontSize: 13 }}>
                      <strong>Skills:</strong> {job.skills.join(", ")}
                    </div>
                    <p className="text-muted small flex-grow-1">{job.description}</p>
                    <div className="d-flex justify-content-between align-items-center mt-3">
                      <Link
                        to={`/job/${job.id}`}
                        className="btn btn-sm"
                        style={{ backgroundColor: "#FF5C35", color: "#fff" }}
                      >
                        View Details
                      </Link>
                      <div className="text-muted small">{job.location}</div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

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
    </div>
  );
}

export default Home;