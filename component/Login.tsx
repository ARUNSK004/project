// Login.tsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import 'bootstrap/dist/css/bootstrap.min.css';
import {validateemail,validatepassword} from '../asset/ValidateForm'
import { Link } from 'react-router-dom';

const Login: React.FC = () => {
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [error, setError] = useState<{ email: string; password: string; invalid: boolean }>({ email: '', password: '', invalid: false });
  const navigate = useNavigate();

  const handlechange=(e:React.ChangeEvent<HTMLInputElement>)=>{

    if(e.target.name=='email'){
        setEmail(e.target.value);
        validateemail(email)?setError({...error,email:''}):setError({...error,email:'Invalid Email'});
    }else if(e.target.name=='password'){
        setPassword(e.target.value);
        validatepassword(password)?setError({...error,password:''}):setError({...error,password:'Password must be at least 8 characters long'});
    }
  }


  const handlesubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if(email=="") setError({...error,email:'Enter Email id'})
    if(password=="") setError({...error,password:'Enter password'})
    setError({ email: '', password: '', invalid: false });
    
    try {
      const response = await axios.post('https://api.example.com/login', {
        email,
        password
      });
      if (response.status === 200) {
        navigate('/dashboard');
      }
    } catch (err) {
      setError({...error, invalid: true });
    }
  };

  return (
    <div className="container-fluid vh-100 p-0">
      <div className="row h-100 m-0">
        <div className="col-md-6 d-none d-md-flex flex-column justify-content-center align-items-center p-5" style={{ backgroundColor: '#FFC107' }}>
          <div className="text-center">
            <div className="mb-4">
              <img src="https://d8it4huxumps7.cloudfront.net/uploads/images/login/login-img-5.png?d=734x734" alt="Professional" className="img-fluid" style={{ maxWidth: '500px' }} />
            </div>
          </div>
        </div>
        <div className="col-md-6 d-flex flex-column justify-content-center align-items-center p-5 bg-light">
          <div className="w-100" style={{ maxWidth: '400px' }}>
            <h2 className="mb-4 text-center">Login</h2>
            <form onSubmit={handlesubmit}>
              <div className="mb-3">
                <label htmlFor="email" className="form-label">Email</label>
                <input
                  type="text"
                  className="form-control"
                  id="email"
                  name='email'
                  value={email}
                  onChange={handlechange}
                  required
                />
                {error.email && (
              <p className="text-danger">
                {error.email}
              </p>
            )}
              </div>
              
              <div className="mb-3">
                <label htmlFor="password" className="form-label">Password</label>
                <input
                  type="password"
                  className="form-control"
                  id="password"
                  name='password'
                  value={password}
                  onChange={handlechange}
                  required
                />
                {error.password && (
              <p className="text-danger">
                {error.password}
              </p>
            )}
              </div>
              
              <button 
                type="submit" 
                className="btn btn-primary w-100 mb-3"
                disabled={(error.email!== "" || error.password!=="")}
              >
                Login
              </button>
              {error.invalid && (
              <p className="text-danger">
                Invalid Email Id or Password
              </p>
            )}
            </form>
            
            <div className="text-center">
              <p>Don't have an account? <Link to='/select-signup' className="text-decoration-none">Sign up</Link></p>
            </div>
            
            <div className="text-center mt-4">
              <p className="small text-muted">
                By logging in, you agree to our <span style={{color:'blue'}}>Terms of Service</span> and <span style={{color:'blue'}}>Privacy Policy</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;