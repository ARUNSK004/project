import React, { useState, ChangeEvent, FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import { validateemail, validatepassword, validatefullname, validatemobile } from '../../asset/ValidateForm';
import axios from 'axios';

interface EmployeeFormData {
  email: string;
  password: string;
  confirmpassword?: string;
  fullname: string;
  description: string;
  companyicon: File | null;
  phonenumber: string;
  industry: string;
  usertype?:string;
}

interface FormErrors {
  email?: string;
  password?: string;
  confirmpassword?: string;
  fullname?: string;
  companyicon?: string;
  description?: string;
  phonenumber?: string;
  invalid?: string;
  industry?:string;
}

const EmployeeSignup: React.FC = () => {
  const navigate = useNavigate();

  const [data, setData] = useState<EmployeeFormData>({
    email: '',
    password: '',
    confirmpassword: '',
    fullname: '',
    description: '',
    companyicon: null,
    phonenumber: '',
    industry: '',
    usertype:'employer'
  });

  const [errors, setErrors] = useState<FormErrors>({});

  const handleInputChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const target = e.target as HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;
    const { name, value } = target;

    setData({ ...data, [name]: value });

    switch (name) {
      case 'email':
        validateemail(value)?setErrors({ ...errors, email: '' }):setErrors({ ...errors, email: 'Invalid Email' });
        break;
      case 'password':
        setErrors({ ...errors, password: validatepassword(value) ? '' : 'Password must be at least 8 characters' });
        break;
      case 'fullname':
        setErrors({ ...errors, fullname: validatefullname(value) ? '' : 'Invalid full name' });
        break;
      case 'phonenumber':
        setErrors({ ...errors, phonenumber: validatemobile(value) ? '' : 'Invalid phone number' });
        break;
      case 'confirmpassword':
        setErrors({ ...errors, confirmpassword: value === data.password ? '' : 'Passwords do not match' });
        break;
      case 'description':
        setErrors({...errors,description:value.length>0 ? '' : 'Description is required'});
        break;
    case 'industry':
        setErrors({ ...errors, industry: value ? '' : 'Please select industry' });
        break;
    }
  };

  const handleCompanyIconChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    if (!file) {
      setData({ ...data, companyicon: null });
      return;
    }

    const validTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/svg+xml'];
    if (!validTypes.includes(file.type)) {
      setErrors({ ...errors, companyicon: 'Please upload a PNG, JPG or SVG image' });
      setData({ ...data, companyicon: null });
      return;
    }

    setData({ ...data, companyicon: file });
    setErrors({ ...errors, companyicon: '' });
  };


  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if(errors.email || errors.password || errors.fullname || errors.confirmpassword  || errors.description || errors.phonenumber || errors.industry){
    setErrors({...errors,invalid:'Please fill all the data before submitting'});
    }
    try {
      delete data.confirmpassword;
      const response = await axios.post('http://localhost:5000/api/v1/signup',data,{
  headers: { "Content-Type": "multipart/form-data" },
})
      if(response.status===200){
        navigate('/login');
      } 
      else{
        throw new Error('Non-200 response');
      }
    } catch (err) {
      console.error(err);
      setErrors({ ...errors, invalid: 'Signup failed. Please try again.' });
    }
  };

  return (
    <div className="container-fluid vh-100 p-0">
      <div className="row h-100 m-0">
        <div className="col-md-6 d-none d-md-flex flex-column justify-content-center align-items-center p-5" style={{ backgroundColor: '#FFC107' }}>
          <div className="mb-4 text-center">
            <img src="https://d8it4huxumps7.cloudfront.net/uploads/images/login/login-img-3.png?d=734x734" alt="Employer" className="img-fluid" style={{ maxWidth: '500px' }} />
          </div>
        </div>

        <div className="col-md-6 d-flex flex-column justify-content-center align-items-center p-5 bg-light">
          <div className="w-100" style={{ maxWidth: '540px' }}>
            <h2 className="mb-4 text-center">Employer Sign Up</h2>

            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label htmlFor="fullname" className="form-label">Company / Contact Name</label>
                <input
                  type="text"
                  className='form-control'
                  id="fullname"
                  name="fullname"
                  value={data.fullname}
                  onChange={handleInputChange}
                  placeholder="Enter company or contact name"
                />
                {errors.fullname && <span className="text-danger">{errors.fullname}</span>}
              </div>

              <div className="mb-3">
                <label htmlFor="email" className="form-label">Email</label>
                <input
                  type="email"
                  className='form-control'
                  id="email"
                  name="email"
                  value={data.email}
                  onChange={handleInputChange}
                  placeholder="Enter your email"
                />
                {errors.email && <span className="text-danger">{errors.email}</span>}
              </div>

              <div className="mb-3">
                <label htmlFor="phonenumber" className="form-label">Phone Number</label>
                <input
                  type="number"
                  className='form-control'
                  id="phonenumber"
                  name="phonenumber"
                  value={data.phonenumber}
                  onChange={handleInputChange}
                  placeholder="Enter phone number"
                />
                {errors.phonenumber && <span className="text-danger">{errors.phonenumber}</span>}
              </div>

              <div className="mb-3">
                <label htmlFor="password" className="form-label">Password</label>
                <input
                  type="password"
                  className='form-control'
                  id="password"
                  name="password"
                  value={data.password}
                  onChange={handleInputChange}
                  placeholder="Enter a password"
                />
                {errors.password && <span className="text-danger">{errors.password}</span>}
              </div>

              <div className="mb-3">
                <label htmlFor="confirmpassword" className="form-label">Confirm Password</label>
                <input
                  type="password"
                  className='form-control'
                  id="confirmpassword"
                  name="confirmpassword"
                  value={data.confirmpassword}
                  onChange={handleInputChange}
                  placeholder="Confirm your password"
                />
                {errors.confirmpassword && <span className="text-danger">{errors.confirmpassword}</span>}
              </div>

              <div className="mb-3">
                <label htmlFor="description" className="form-label">Company Description</label>
                <textarea
                  id="description"
                  name="description"
                  className='form-control'
                  value={data.description}
                  onChange={handleInputChange}
                  rows={4}
                  placeholder="Brief description about your company"
                />
                {errors.description && <span className="text-danger">{errors.description}</span>}
              </div>

             <div className="mb-3">
                <label htmlFor="industry" className="form-label">Company Type / Industry</label>
                <select
                  id="industry"
                  name="industry"
                  className="form-select border-secondary"
                  value={data.industry}
                  onChange={handleInputChange}
                >
                  <option value="">Select industry</option>
                  <option value="MNC">MNC</option>
                  <option value="IT - Software">IT - Software</option>
                  <option value="Fintech">Fintech</option>
                  <option value="Startup">Startup</option>
                  <option value="Healthcare">Healthcare</option>
                  <option value="Education">Education</option>
                  <option value="Other">Other</option>
                </select>
                {errors.industry && <span className="text-danger">{errors.industry}</span>}
              </div>

              <div className="mb-3">
                <label htmlFor="companyicon" className="form-label">Company Icon</label>
                <input
                  type="file"
                  id="companyicon"
                  name="companyicon"
                  accept="image/png,image/jpeg,image/svg+xml"
                  className={`form-control ${errors.companyicon ? 'is-invalid' : ''}`}
                  onChange={handleCompanyIconChange}
                />
                {data.companyicon && (
                  <div className="mt-2">
                    <small className="text-muted">Selected: {data.companyicon.name}</small>
                  </div>
                )}
                {errors.companyicon && <span className="text-danger">{errors.companyicon}</span>}
              </div>

              <button type="submit" className="btn btn-primary w-100 mb-3" disabled={errors.email!==""  || errors.fullname!=="" || errors.confirmpassword!==""  || errors.description!=="" || errors.phonenumber!==""}>
                Sign Up
              </button>

              {errors.invalid && <div className="text-danger text-center">{errors.invalid}</div>}

            </form>

            <div className="text-center mt-3">
              <p>Already have an account? <Link to="/login" className="text-decoration-none">Login</Link></p>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};

export default EmployeeSignup;
