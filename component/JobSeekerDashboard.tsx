import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

type Job = {
  id: string;
  title: string;
  company: string;
  description: string;
  skills: string[];
  location: string;
  salary: string;
  score: Record<string, number>; // required skill scores
};

type User = {
  name: string;
  skills: string[];
  score: Record<string, number>; // user scores per skill
};

const JobSeekerDashboard: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [filteredJobs, setFilteredJobs] = useState<Job[]>([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch user details
        // const userRes = await axios.get("http://localhost:5000/user/:emailid");
        // const userData = userRes.data;
        const userData: User = {
          name: "John Doe",
          skills: ["JavaScript", "React", "Node.js", "SQL"],
            score: {
            "JavaScript": 85,
            "React": 90,
            "Node.js": 80,
            "SQL": 75
          }
        };

        setUser(userData);

        // Fetch all job posts
        const jobRes = await axios.get("http://localhost:5000/Home");
        const jobData: Job[] = jobRes.data;
        setJobs(jobData);

        // Filter based on skill & score match
        const matches = jobData.filter((job) =>
          job.skills.some(
            (skill) =>
              userData.skills.includes(skill) &&
              userData.score[skill] >= (job.score[skill] || 0)
          )
        );
        setFilteredJobs(matches);
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };
    fetchData();
  }, []);

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearch(e.target.value);
  };

  const displayedJobs = filteredJobs.filter(
    (job) =>
      job.title.toLowerCase().includes(search.toLowerCase()) ||
      job.company.toLowerCase().includes(search.toLowerCase()) ||
      job.skills.some((skill) =>
        skill.toLowerCase().includes(search.toLowerCase())
      )
  );

return (
    <div style={{ backgroundColor: "#FFFDF5", minHeight: "100vh" }}>
      <div className="container py-5">
        <div className="row align-items-center gx-5">
          <div className="col-lg-7">
            <h1 style={{ fontWeight: 700, fontSize: "2.8rem", marginBottom: 12 }}>
              Your <span style={{ color: "#FF5C35" }}>future</span> starts here
            </h1>
            <p className="text-muted mb-4" style={{ fontSize: 18 }}>
              Discover curated jobs that match your skills. Get hired by top companies.
            </p>
            <div className="d-flex gap-4 mt-4">
              <div>
                <div style={{ fontWeight: 700, color: "#333" }}>11M+</div>
                <div className="text-muted" style={{ fontSize: 13 }}>Job opportunities</div>
              </div>
              <div>
                <div style={{ fontWeight: 700, color: "#333" }}>Top Companies</div>
                <div className="text-muted" style={{ fontSize: 13 }}>Hire skilled talent</div>
              </div>
            </div>
          </div>

          <div className="col-lg-5 d-none d-lg-block">
            <div className="text-end">
              <img
                src='https://d8it4huxumps7.cloudfront.net/uploads/images/676e5f765e786_internship_portal.png?d=1000x600'
                alt="hero"
                style={{ maxWidth: "100%", height: "auto", borderRadius: 12 }}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="container pb-5">
        <div className="input-group mb-4 shadow-sm">
          <input
            type="text"
            className="form-control form-control-lg rounded-start-pill"
            placeholder="Search for skill / job title / company name"
            value={search}
            onChange={handleSearch}
            aria-label="Search jobs"
          />
          <button
            className="btn rounded-end-pill"
            style={{ backgroundColor: "#FF5C35", color: "#fff" }}
          >
            Search
          </button>
        </div>

        <h4 className="mb-4">Jobs you might like</h4>

        <div className="row g-4">
          {displayedJobs.length === 0 ? (
            <div className="col-12">
              <div>No matching jobs found.</div>
            </div>
          ) : (
            displayedJobs.map((job) => (
              <div className="col-12 col-md-6 col-lg-4" key={job.id}>
                <div className="card h-100 shadow-sm">
                  <div className="card-body d-flex flex-column">
                    <h5 className="card-title">{job.title}</h5>
                    <h6 className="text-muted" style={{ fontSize: 14 }}>
                      {job.company}
                    </h6>

                    <p className="mt-2 mb-1" style={{ fontWeight: 700, color: "#0ca02c" }}>
                      {job.salary}
                    </p>

                    <div className="mb-3" style={{ fontSize: 13 }}>
                      <strong>Skills:</strong> {job.skills.join(", ")}
                    </div>

                    <p className="text-muted small flex-grow-1">{job.description}</p>

                    <div className="d-flex align-items-center mt-3">
                      <div className="text-muted small">{job.location}</div>

                      <div className="ms-auto">
                        <Link to={`/job/${job.id}`}>
                          <button
                            type="button"
                            className="btn btn-sm"
                            style={{
                              backgroundColor: "#FF5C35",
                              color: "#fff",
                            paddingLeft: "14px",
                            paddingRight: "14px",
                            borderRadius: "6px",
                          }}
                        >
                          Apply
                        </button>
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default JobSeekerDashboard;
