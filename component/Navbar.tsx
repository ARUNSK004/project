import React, { Dispatch, SetStateAction, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";

type User = {
  name: string;
  type: "jobseeker" | "employer";
  email: string;
};

interface Navbarprops {
  user: User | null;
  setUser: Dispatch<SetStateAction<User | null>>;
}

const Navbar: React.FC<Navbarprops> = ({ user, setUser }: Navbarprops) => {
  const navigate = useNavigate();

  // Hydrate from localStorage if parent hasn't
  useEffect(() => {
    if (!user) {
      try {
        const raw = localStorage.getItem("user");
        if (raw) {
          const parsed = JSON.parse(raw);
          // basic validation
          if (parsed && parsed.name && parsed.type && parsed.email) {
            setUser(parsed);
          }
        }
      } catch (err) {
        console.warn("Failed to parse user from localStorage:", err);
      }
    }
    // only run once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("user");
    setUser(null);
    navigate("/login");
  };

  // When clicking the logo, go to role-specific dashboard if user exists
  const handleLogoClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (user?.type === "jobseeker") {
      navigate("/jobseeker-dashboard");
    } else if (user?.type === "employer") {
      navigate("/employee-dashboard");
    } else {
      navigate("/");
    }
  };

  return (
    <nav className="navbar navbar-expand-lg bg-white border-bottom shadow-sm py-2">
      <div className="container-fluid">
        <div>
          {/* Use a button/link that routes conditionally */}
          <a href="/" onClick={handleLogoClick} className="nav-link" style={{ marginLeft: "10px", textDecoration: "none" }}>
            <span style={{ color: "#FF5C35", fontWeight: 700, fontSize: "25px" }}>Job</span>
            <span style={{ color: "#333333", fontWeight: 700 }}>Nest</span>
          </a>

          <button
            className="navbar-toggler"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#navbarContent"
          >
            <span className="navbar-toggler-icon"></span>
          </button>
        </div>

        <div className="collapse navbar-collapse" id="navbarContent">
          <ul className="navbar-nav ms-4 mb-2 mb-lg-0">
            {!user && null}

            {user?.type === "jobseeker" && (
              <>
                <li className="nav-item">
                  <Link className="nav-link fw-semibold text-dark px-3" to="/jobs">Jobs</Link>
                </li>
                <li className="nav-item">
                  <Link className="nav-link fw-semibold text-dark px-3" to="/companies">Companies</Link>
                </li>
              </>
            )}

            {user?.type === "employer" && (
              <li className="nav-item">
                <Link className="nav-link fw-semibold text-dark px-3" to="/post-job">Post a Job</Link>
              </li>
            )}
          </ul>

          <div className="d-flex align-items-center ms-auto">
            {!user ? (
              <>
                <Link to="/login" className="btn btn-outline-primary rounded-pill px-4 me-2 fw-semibold">
                  Login
                </Link>
                <Link to="/select-signup" className="btn btn-primary rounded-pill px-4 fw-semibold" style={{ backgroundColor: "#FF5C35", borderColor: "#FF5C35" }}>
                  Register
                </Link>
              </>
            ) : (
              <>
                <Link to="/messages" className="btn btn-outline-secondary rounded-pill px-4 me-2 fw-semibold">Messages</Link>

                <div className="dropdown">
                  <button
                    className="btn btn-light rounded-pill border px-4 dropdown-toggle fw-semibold"
                    style={{ backgroundColor: "#FF5C35", borderColor: "#FF5C35", color: "#fff" }}
                    type="button"
                    data-bs-toggle="dropdown"
                    aria-expanded="false"
                  >
                    {user.name}
                  </button>

                  <ul className="dropdown-menu dropdown-menu-end">
                    {user.type === "jobseeker" ? (
                      <>
                        <li><Link className="dropdown-item" to="/jobseeker-profile">Profile</Link></li>
                        <li><Link className="dropdown-item" to="/my-applications">My Applications</Link></li>
                        <li><button className="dropdown-item text-danger" onClick={handleLogout}>Logout</button></li>
                      </>
                    ) : (
                      <>
                        <li><Link className="dropdown-item" to="/employee-profile">Profile</Link></li>
                        <li><Link className="dropdown-item" to="/totaljobpost">Total Posted Jobs</Link></li>
                        <li><Link className="dropdown-item" to="/interview-schedule">Interview Schedule</Link></li>
                        <li><button className="dropdown-item text-danger" onClick={handleLogout}>Logout</button></li>
                      </>
                    )}
                  </ul>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
