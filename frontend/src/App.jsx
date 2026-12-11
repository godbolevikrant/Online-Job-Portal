import { Routes, Route } from "react-router-dom";
import Layout from "./components/Layout.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import Home from "./pages/Home.jsx";
import Jobs from "./pages/Jobs.jsx";
import JobDetail from "./pages/JobDetail.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import SeekerDashboard from "./pages/SeekerDashboard.jsx";
import EmployerDashboard from "./pages/EmployerDashboard.jsx";
import JobForm from "./pages/JobForm.jsx";
import Applicants from "./pages/Applicants.jsx";
import About from "./pages/About.jsx";
import Contact from "./pages/Contact.jsx";



export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/jobs" element={<Jobs />} />
        <Route path="/jobs/:id" element={<JobDetail />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} /> 
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route path="/dashboard" element={<ProtectedRoute role="seeker"><SeekerDashboard /></ProtectedRoute>} />

        <Route path="/employer" element={<ProtectedRoute role="employer"><EmployerDashboard /></ProtectedRoute>} />
        <Route path="/employer/jobs/new" element={<ProtectedRoute role="employer"><JobForm /></ProtectedRoute>} />
        <Route path="/employer/jobs/:id/edit" element={<ProtectedRoute role="employer"><JobForm /></ProtectedRoute>} />
        <Route path="/employer/jobs/:id/applicants" element={<ProtectedRoute role="employer"><Applicants /></ProtectedRoute>} />

        <Route path="*" element={<p className="note">Page not found.</p>} />
      </Route>
    </Routes>
  
    
  );
  
}
