// SelectSignup.tsx
import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';

const SelectSignup: React.FC = () => {
  const navigate = useNavigate();

  const handleCandidateSignup = () => navigate('/signup-jobseeker');
  const handleRecruiterSignup = () => navigate('/signup-employee');

  return (
    <div className="container-fluid vh-100 p-0">
      <div className="row h-100 m-0">
        {/* Left Image Section */}
        <div
          className="col-md-6 d-none d-md-flex flex-column justify-content-center align-items-center p-5 mb-4 text-center"
          style={{ backgroundColor: '#FFC107' }}
        >
          <img
            src="https://d8it4huxumps7.cloudfront.net/uploads/images/login/login-img-1.png?d=734x734"
            alt="Person with laptop"
            className="img-fluid"
            style={{ maxWidth: '500px' }}
          />
        </div>

        {/* Right Signup Options */}
        <div
          className="col-md-6 d-flex flex-column align-items-center bg-light position-relative"
          style={{ paddingTop: '10%' }}
        >
          <div className="position-relative" style={{ maxWidth: '400px' }}>
            <h2 className="mb-4 text-center">Create a new account</h2>

            {/* Candidate Card */}
            <div
              className="card mb-3 border-0 shadow-sm signup-card"
              onClick={handleCandidateSignup}
            >
              <div className="card-body d-flex align-items-center">
                <img
                  src="https://cdn.unstop.com/assets/icons/group.svg"
                  alt="Candidate"
                />
                <div style={{ paddingLeft: '20px' }}>
                  <h5 className="card-title mb-1">Sign up as a Candidate</h5>
                  <p className="card-text small text-muted mb-0">
                    Compete, learn, and apply for jobs and internships
                  </p>
                </div>
              </div>
            </div>

            {/* Recruiter Card */}
            <div
              className="card mb-4 border-0 shadow-sm signup-card"
              onClick={handleRecruiterSignup}
            >
              <div className="card-body d-flex align-items-center">
                <img
                  src="https://cdn.unstop.com/assets/icons/user-search.svg"
                  alt="Recruiter"
                />
                <div style={{ paddingLeft: '20px' }}>
                  <h5 className="card-title mb-1">Sign up as a Recruiter</h5>
                  <p className="card-text small text-muted mb-0">
                    Host competitions and hire talented individuals
                  </p>
                </div>
              </div>
            </div>

            {/* Login Link */}
            <div className="text-center mt-4">
              <p className="mb-0">
                Already have an account?{' '}
                <Link to="/login" className="text-decoration-none">
                  Login
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 🔽 Custom CSS for hover effect */}
      <style>
        {`
          .signup-card {
            cursor: pointer;
            transition: all 0.3s ease;
            border-radius: 12px;
          }
          .signup-card:hover {
            transform: translateY(-6px);
            box-shadow: 0 8px 20px rgba(0,0,0,0.15);
            border: 1px solid #007bff;
            background-color: #f8f9ff;
          }
          .signup-card:hover h5 {
            color: #007bff;
          }
        `}
      </style>
    </div>
  );
};

export default SelectSignup;
