// JobseekerSignup.tsx
import React, { useState, ChangeEvent, FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import { validateemail, validatepassword, validatefullname, validatemobile, skillsetvalidate, preferencevalidate } from '../asset/ValidateForm';
import axios from 'axios';

enum Skills {
  Java = 'Java',
  Python = 'Python',
  Ruby = 'Ruby',
  JavaScript = 'JavaScript',
  TypeScript = 'TypeScript',
  React = 'React',
  NodeJS = 'NodeJS',
  AWS = 'AWS',
  Docker = 'Docker',
  MongoDB = 'MongoDB'
}

enum Preference {
  Fulltime = 'Fulltime',
  Remote = 'Remote',
  Parttime = 'Parttime',
  Contract = 'Contract',
  Internship = 'Internship'
}

interface JobseekerFormData {
  email: string;
  password: string;
  confirmpassword?: string;
  fullname: string;
  skills: Skills[];
  preferredJob: Preference[];
  resume: File | null;
  phonenumber: string;
  experience: string;
}

interface FormErrors {
  email?: string;
  password?: string;
  confirmpassword?: string;
  fullname?: string;
  skills?: string;
  preferredJob?: string;
  resume?: string;
  phonenumber?: string;
  invalid?:string
  experience?:string
}

const JobseekerSignup: React.FC = () => {
  const navigate = useNavigate();
  
  const [data, setData] = useState<JobseekerFormData>({
    email: '',
    password: '',
    confirmpassword: '',
    fullname: '',
    skills: [],
    preferredJob: [],
    resume: null,
    phonenumber: "",
    experience: ''
  });

  const [errors, setErrors] = useState<FormErrors>({});

  const handleInputChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
      setData({ ...data, [name]: value });
    
    switch (name) {
      case 'email': {
        validateemail(value)?setErrors({ ...errors, email: '' }):setErrors({ ...errors, email: 'Invalid Email' });
        break;
      }
      case 'password': {
        validatepassword(value)?setErrors({ ...errors, password: '' }):setErrors({ ...errors, password: 'Password must be at least 8 characters' });
        break;
      }
      case 'fullname': {
        validatefullname(value)?setErrors({ ...errors, fullname: '' }):setErrors({ ...errors, fullname: 'Invalid full name' });
        break;
      }
      case 'phonenumber': {
        validatemobile(value)?setErrors({ ...errors, phonenumber: '' }):setErrors({ ...errors, phonenumber: 'Invalid phone number' });
        break;
      }
      case 'confirmpassword': {
        value === data.password ? setErrors({ ...errors, confirmpassword: '' }) : setErrors({ ...errors, confirmpassword: 'Passwords do not match' });
        break;
      }
      case 'experience': {
            setErrors({ ...errors, experience: value ? '' : 'Please select experience' });
        break;
    }
  }};

  const handleSkillChange = (skill: Skills) => {
    const updatedSkills = data.skills.includes(skill)
      ? data.skills.filter(s => s !== skill)
      : [...data.skills, skill];

    setData({ ...data, skills: updatedSkills });
    skillsetvalidate(updatedSkills)
      ? setErrors({ ...errors, skills: '' })
      : setErrors({ ...errors, skills: 'Please select at least one skill' });
  };

  const handlePreferenceChange = (preference: Preference) => {
    const updatedPreferences = data.preferredJob.includes(preference)
      ? data.preferredJob.filter(p => p !== preference)
      : [...data.preferredJob, preference];

    setData({ ...data, preferredJob: updatedPreferences });
    preferencevalidate(updatedPreferences)
      ? setErrors({ ...errors, preferredJob: '' })
      : setErrors({ ...errors, preferredJob: 'Please select at least one job preference' });
  };

  const handleResumeChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    if (file) {
      const validTypes = [
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
      ];
      if (validTypes.includes(file.type)) {
        setData({ ...data, resume: file });
        setErrors({ ...errors, resume: '' });
      } else {
        setErrors({ ...errors, resume: 'Please upload a PDF or Word document' });
        setData({ ...data, resume: null });
      }
    }
  };
 
  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if(errors.email || errors.password || errors.fullname || errors.phonenumber || errors.experience || errors.confirmpassword || errors.skills || errors.preferredJob || errors.resume){
    setErrors({...errors,invalid:'Please fill all data before submitting'});
    return;
    }

    try {
        delete data.confirmpassword;
        const response = await axios.post('https://api.example.com/jobseeker-signup', data);
        if (response.status !== 200) {
          throw new Error('Non-200 response');
        }
      console.log('Jobseeker signup data:', data);
      navigate('/dashboard');
    } catch (error) {
      console.error('Signup error:', error);
      setErrors({ ...errors, invalid: 'Signup failed. Please try again.' });
    }
  };

  return (
    <div className="container-fluid vh-100 p-0">
      <div className="row h-100 m-0">
        <div className="col-md-6 d-none d-md-flex flex-column justify-content-center align-items-center p-5" style={{ backgroundColor: '#FFC107' }}>
          <div className="mb-4 text-center">
            <img src="https://d8it4huxumps7.cloudfront.net/uploads/images/login/login-img-2.png?d=734x734" alt="Job Seeker" className="img-fluid fixed" style={{ maxWidth: '500px' }} />
          </div>
        </div>
        
        <div className="col-md-6 d-flex flex-column justify-content-center align-items-center p-5 bg-light">
          <div className="w-100" style={{ maxWidth: '500px' }}>
            <h2 className="mb-4 text-center">Candidate Sign Up</h2>
            
            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label htmlFor="fullname" className="form-label">Full Name</label>
                <input
                  type="text"
                  className='form-control'
                  id="fullname"
                  name="fullname"
                  value={data.fullname}
                  onChange={handleInputChange}
                  placeholder="Enter your full name"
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
                  placeholder="Enter your phone number"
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
                  placeholder="Enter your password"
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
                <label className="form-label">Skills</label>
                <div className={`border rounded p-3 bg-white ${errors.skills ? 'is-invalid' : ''}`}>
                  <div className="row g-2">
                    {Object.values(Skills).map(skill => (
                      <div key={skill} className="col-md-6">
                        <div className="form-check">
                          <input
                            className="form-check-input"
                            type="checkbox"
                            id={`skill-${skill}`}
                            checked={data.skills.includes(skill)}
                            onChange={() => handleSkillChange(skill)}
                          />
                          <label className="form-check-label" htmlFor={`skill-${skill}`}>
                            {skill}
                          </label>
                        </div>
                      </div>
                    ))}
                  </div>
                  {errors.skills && <span className="text-danger">{errors.skills}</span>}
                </div>
              </div>

              <div className="mb-3">
                <label className="form-label">Job Preferences</label>
                <div className={`border rounded p-3 bg-white ${errors.preferredJob ? 'is-invalid' : ''}`}>
                  <div className="row g-2">
                    {Object.values(Preference).map(pref => (
                      <div key={pref} className="col-md-6">
                        <div className="form-check">
                          <input
                            className="form-check-input"
                            type="checkbox"
                            id={`pref-${pref}`}
                            checked={data.preferredJob.includes(pref)}
                            onChange={() => handlePreferenceChange(pref)}
                          />
                          <label className="form-check-label" htmlFor={`pref-${pref}`}>
                            {pref}
                          </label>
                        </div>
                      </div>
                    ))}
                  </div>
                  {errors.preferredJob && <span className="text-danger">{errors.preferredJob}</span>}
                </div>
              </div>

              <div className="mb-3">
                <label htmlFor="industry" className="form-label">Company Type / Industry</label>
                <select
                  id="industry"
                  name="industry"
                  className="form-select"
                  value={data.experience}
                  onChange={handleInputChange}
                >
                  <option value="">Select experience</option>
                  <option value="Fresher">Fresher</option>
                  <option value="1-3">1-3</option>
                  <option value="4-7">4-7</option>
                  <option value="7+">7+</option>
                </select>
                {errors.experience && <span className="text-danger">{errors.experience}</span>}
              </div>

              <div className="mb-3">
                <label htmlFor="resume" className="form-label">Resume</label>
                <input
                  type="file"
                  className='form-control'
                  id="resume"
                  accept=".pdf,.doc,.docx"
                  onChange={handleResumeChange}
                />
                {data.resume && (
                  <div className="mt-2">
                    <small className="text-muted">Selected: {data.resume.name}</small>
                  </div>
                )}
                {errors.resume && <span className="text-danger">{errors.resume}</span>}
                <div className="form-text">Upload your resume (PDF, DOC, or DOCX)</div>
              </div>    
              
              <button 
                type="submit" 
                className="btn btn-primary w-100 mb-3"
                disabled={errors.email!=="" || errors.password!=="" || errors.fullname!=="" || errors.phonenumber!=="" || errors.confirmpassword!=="" || errors.skills!=="" || errors.preferredJob!=="" || errors.resume!==""  || errors.experience!==""}
              >Sign Up
              </button>
              {errors.invalid && <span className="text-danger">{errors.invalid}</span>}
            </form>
            
            <div className="text-center">
              <p>Already have an account? <Link to="/login" className="text-decoration-none">Login</Link></p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default JobseekerSignup;
