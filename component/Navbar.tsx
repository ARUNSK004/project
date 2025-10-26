import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";

interface User {
  name: string;
  type: "jobseeker" | "employer";
}

const Navbar: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const navigate = useNavigate();
// localStorage.setItem('user', JSON.stringify({ name: 'John Doe', type: 'jobseeker' }));

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("user");
    setUser(null);
    navigate("/login");
  };

  return (
    <nav className="navbar navbar-expand-lg bg-white border-bottom shadow-sm py-2">
      <div className="container-fluid">
        <Link className="nav-link" style={{ marginLeft: "10px" }} to="/">
          <span style={{ color: "#FF5C35", fontWeight: 700, fontSize: "25px" }}>Job</span>
          <span style={{ color: "#333333", fontWeight: 700 }}>Nest</span>
        </Link>

        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarContent"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="navbarContent">
          <ul className="navbar-nav ms-4 mb-2 mb-lg-0">
            {!user && (
              <>
              </>
            )}

            {user?.type === "jobseeker" && (
              <>
                <li className="nav-item">
                  <Link className="nav-link fw-semibold text-dark px-3" to="/jobs">
                    Jobs
                  </Link>
                </li>
                <li className="nav-item">
                  <Link className="nav-link fw-semibold text-dark px-3" to="/companies">
                    Companies
                  </Link>
                </li>
              </>
            )}

            {user?.type === "employer" && (
              <li className="nav-item">
                <Link className="nav-link fw-semibold text-dark px-3" to="/post-job">
                  Post a Job
                </Link>
              </li>
            )}
          </ul>

          <div className="d-flex align-items-center ms-auto">
            {!user ? (
              <>
                <Link
                  to="/login"
                  className="btn btn-outline-primary rounded-pill px-4 me-2 fw-semibold"
                >
                  Login
                </Link>
                <Link
                  to="/select-signup"
                  className="btn btn-primary rounded-pill px-4 fw-semibold"
                  style={{ backgroundColor: "#FF5C35", borderColor: "#FF5C35" }}
                >
                  Register
                </Link>
              </>
            ) : (
              <>
                <Link
                  to="/messages"
                  className="btn btn-outline-secondary rounded-pill px-4 me-2 fw-semibold"
                >
                  Messages
                </Link>
                {user.type === "jobseeker" ? (
                <div className="dropdown">
                  <button
                    className="btn btn-light rounded-pill border px-4 dropdown-toggle fw-semibold"
                    style={{ backgroundColor: "#FF5C35", borderColor: "#FF5C35"  ,color:"#fff"}}
                    type="button"
                    data-bs-toggle="dropdown"
                    aria-expanded="false"
                  >
                    {user.name}
                  </button>
                  <ul className="dropdown-menu dropdown-menu-end">
                    <li>
                      <Link className="dropdown-item" to="/profile">
                        Profile
                      </Link>
                    </li>
                    <li>
                      <Link className="dropdown-item" to="/my-applications">
                        My Applications
                      </Link>
                    </li>
                    <li>
                      <button className="dropdown-item text-danger" onClick={handleLogout}>
                        Logout
                      </button>
                    </li>
                  </ul>
                </div>):(
                  <div className="dropdown">
                  <button
                    className="btn btn-light rounded-pill border px-4 dropdown-toggle fw-semibold"
                    style={{ backgroundColor: "#FF5C35", borderColor: "#FF5C35"  ,color:"#fff"}}
                    type="button"
                    data-bs-toggle="dropdown"
                    aria-expanded="false"
                  >
                    {user.name}
                  </button>
                  <ul className="dropdown-menu dropdown-menu-end">
                    <li>
                      <Link className="dropdown-item" to="/profile">
                        Profile
                      </Link>
                    </li>
                    <li>
                      <Link className="dropdown-item" to="/posted-jobs">
                        Total Posted Jobs
                      </Link>
                    </li>
                    <li>
                      <Link className="dropdown-item" to="/interview-schedule">
                        Interview Schedule
                      </Link>
                    </li>
                    
                    <li>
                      <button className="dropdown-item text-danger" onClick={handleLogout}>
                        Logout
                      </button>
                    </li>
                  </ul>
                </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
