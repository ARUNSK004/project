import './App.css';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Navbar from './component/Navbar';
import Home from './component/Home';
import Login from './component/Login';
import SelectSignup from './component/SelectSignup';
import JobseekerSignup from './component/JobseekerSignup';
import EmployeeSignup from './component/EmployeeSignup';
import Quiz from './component/Quiz';
import JobSeekerDashboard from './component/JobSeekerDashboard';
import ApplyJob from './component/ApplyJob';
import Jobs from './component/Jobs';
import Companys from './component/Companys';
import Visitcompany from './component/Visitcompany';

function App() {
  return (
    <BrowserRouter>
    <Navbar />
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path='/login' element={<Login />} />
      <Route path='/select-signup' element={<SelectSignup/>}/>
      <Route path='/signup-jobseeker' element={<JobseekerSignup />} />
      <Route path='/signup-employee' element={<EmployeeSignup/>}/>
      <Route path='/quiz' element={<Quiz/>}/>
      <Route path='/jobseeker-dashboard' element={<JobSeekerDashboard/>}/>
      <Route path='/job/:id' element={<ApplyJob/>}/>
      <Route path='/jobs' element={<Jobs />} />
      <Route path='/companies' element={<Companys />} />
      <Route path='/company/:id' element={<Visitcompany/>}/>
    </Routes>

    </BrowserRouter>

  );
}

export default App;
