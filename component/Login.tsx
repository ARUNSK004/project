// Login.tsx
import React, { Dispatch, SetStateAction, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import "bootstrap/dist/css/bootstrap.min.css";
import { validateemail, validatepassword } from "../asset/ValidateForm";

type User = {
  name: string;
  type: "jobseeker" | "employer";
  email: string;
};

interface LoginProps {
  setUser: Dispatch<SetStateAction<User | null>>;
}

const Login: React.FC<LoginProps> = ({ setUser }) => {
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");

  const [errors, setErrors] = useState<{ email?: string; password?: string; invalid?: string }>(
    {}
  );
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;

    if (name === "email") {
      setEmail(value);
      setErrors((prev) => ({ ...prev, email: validateemail(value) ? "" : "Invalid email" }));
    } else if (name === "password") {
      setPassword(value);
      setErrors((prev) => ({
        ...prev,
        password: validatepassword(value) ? "" : "Password must be at least 8 characters",
      }));
    }
  };

  const normalizeResponseUser = (resData: any) => {
    // support multiple shapes:
    // shape A: { token, user: { id, email, fullname, usertype, test? } }
    // shape B: [{ email, fullname, usertype, test? }] (older)
    if (!resData) return null;
    if (resData.user) return resData.user;
    if (Array.isArray(resData) && resData.length > 0) return resData[0];
    if (resData.length === 0) return null;
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    if (!email) {
      setErrors((p) => ({ ...p, email: "Enter email" }));
      return;
    }
    if (!password) {
      setErrors((p) => ({ ...p, password: "Enter password" }));
      return;
    }
    if (!validateemail(email)) {
      setErrors((p) => ({ ...p, email: "Invalid email" }));
      return;
    }
    if (!validatepassword(password)) {
      setErrors((p) => ({ ...p, password: "Password must be at least 8 characters" }));
      return;
    }

    setLoading(true);
    try {
      const res = await axios.post("http://localhost:5000/api/v1/login", { email, password });

      // Accept multiple response formats:
      // preferred: { token, user: { id, email, fullname, usertype, test? } }
      // fallback: array like [{ email, fullname, usertype, test? }]
      const data = res.data;
      const token = data?.token ?? (Array.isArray(data) && data[0]?.token) ?? null;
      let userPayload = normalizeResponseUser(data);

      // Some older endpoints returned array of users (data[0]). If token not present but array present, try array[0]
      if (!userPayload && Array.isArray(data) && data.length > 0) userPayload = data[0];

      if (!userPayload) {
        // if still not found, try data.user again or throw
        throw new Error("Invalid login response from server");
      }

      // store token if present
      if (token) {
        localStorage.setItem("token", token);
      }

      // store normalized user in localStorage too for app use
      const normalizedUserForStorage = {
        name: userPayload.fullname ?? userPayload.name ?? "",
        email: userPayload.email ?? email,
        type: (userPayload.usertype ?? userPayload.type ?? "jobseeker") as "jobseeker" | "employer",
      };
      localStorage.setItem("user", JSON.stringify(normalizedUserForStorage));

      // set user in parent state
      setUser(normalizedUserForStorage);

      // navigate depending on type and test flag (if present)
      const isJobseeker = (normalizedUserForStorage.type === "jobseeker");
      console.log("test",userPayload)
      const tookTest = userPayload.test === true || userPayload.test === "true";

      if (isJobseeker && !tookTest) {
        navigate("/quiz");
        return;
      } else if (isJobseeker) {
        navigate("/jobseeker-dashboard");
        return;
      } else {
        navigate("/employee-dashboard");
        return;
      }
    } catch (err: any) {
      console.error("Login failed:", err);
      const message =
        err?.response?.data?.message ??
        err?.response?.data ??
        err?.message ??
        "Invalid email or password";
      setErrors({ invalid: String(message) });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container-fluid vh-100 p-0">
      <div className="row h-100 m-0">
        <div
          className="col-md-6 d-none d-md-flex flex-column justify-content-center align-items-center p-5"
          style={{ backgroundColor: "#FFC107" }}
        >
          <div className="text-center">
            <div className="mb-4">
              <img
                src="https://d8it4huxumps7.cloudfront.net/uploads/images/login/login-img-5.png?d=734x734"
                alt="Professional"
                className="img-fluid"
                style={{ maxWidth: "500px" }}
              />
            </div>
          </div>
        </div>

        <div className="col-md-6 d-flex flex-column justify-content-center align-items-center p-5 bg-light">
          <div className="w-100" style={{ maxWidth: "400px" }}>
            <h2 className="mb-4 text-center">Login</h2>

            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label htmlFor="email" className="form-label">
                  Email
                </label>
                <input
                  type="text"
                  className="form-control"
                  id="email"
                  name="email"
                  value={email}
                  onChange={handleChange}
                  required
                />
                {errors.email && <p className="text-danger">{errors.email}</p>}
              </div>

              <div className="mb-3">
                <label htmlFor="password" className="form-label">
                  Password
                </label>
                <input
                  type="password"
                  className="form-control"
                  id="password"
                  name="password"
                  value={password}
                  onChange={handleChange}
                  required
                />
                {errors.password && <p className="text-danger">{errors.password}</p>}
              </div>

              <button
                type="submit"
                className="btn btn-primary w-100 mb-3"
                disabled={loading}
              >
                {loading ? "Signing in…" : "Login"}
              </button>

              {errors.invalid && <p className="text-danger">{errors.invalid}</p>}
            </form>

            <div className="text-center">
              <p>
                Don't have an account?{" "}
                <Link to="/select-signup" className="text-decoration-none">
                  Sign up
                </Link>
              </p>
            </div>

            <div className="text-center mt-4">
              <p className="small text-muted">
                By logging in, you agree to our <span style={{ color: "blue" }}>Terms of Service</span> and{" "}
                <span style={{ color: "blue" }}>Privacy Policy</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
