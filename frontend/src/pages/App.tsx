
import React from 'react'
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom'
import Home from './Home'
import Jobs from './Jobs'
import Apply from './Apply'
import Dashboard from './Dashboard'
import Login from './Login'
import AdminJobs from './AdminJobs'
import AdminJobsList from './AdminJobsList'
import AdminForms from './AdminForms'
import AdminReview from './AdminReview'
import AdminReviewDetail from './AdminReviewDetail'

export default function App(){
  const role = localStorage.getItem('role')
  return (
    <BrowserRouter>
      <main className="max-w-6xl mx-auto p-6">
        <header className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">CSIR–SERC Recruitment</h1>
          <nav className="flex gap-4">
            <Link to="/" className="hover:underline">Home</Link>
            <Link to="/jobs" className="hover:underline">Jobs</Link>
            <Link to="/dashboard" className="hover:underline">Applicant</Link>
            <Link to="/login" className="hover:underline">Login</Link>
            {role==='ADMIN' && (<>
              <Link to="/admin/jobs" className="hover:underline">Admin</Link>
              <Link to="/admin/forms" className="hover:underline">Forms</Link>
              <Link to="/admin/jobs/list" className="hover:underline">Job List</Link>
              <Link to="/admin/review" className="hover:underline">Review</Link>
            </>)}
          </nav>
        </header>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/jobs" element={<Jobs />} />
          <Route path="/apply" element={<Apply />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/login" element={<Login />} />
          <Route path="/admin/jobs" element={<AdminJobs />} />
          <Route path="/admin/forms" element={<AdminForms />} />
          <Route path="/admin/jobs/list" element={<AdminJobsList />} />
          <Route path="/admin/review" element={<AdminReview />} />
          <Route path="/admin/review/:id" element={<AdminReviewDetail />} />
        </Routes>
      </main>
    </BrowserRouter>
  )
}
