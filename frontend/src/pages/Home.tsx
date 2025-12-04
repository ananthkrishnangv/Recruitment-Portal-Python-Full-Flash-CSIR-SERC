
import React from 'react'
import { Link } from 'react-router-dom'
export default function Home(){
  return (
    <section className="text-center py-10">
      <h2 className="text-4xl font-bold">Apply for Scientist, Technical Officer, Technical Assistant, Technician</h2>
      <p className="mt-3 opacity-80">Modern, accessible portal aligned with GIGW and WCAG principles.</p>
      <div className="mt-6 flex justify-center gap-4">
        <Link to="/jobs" className="px-6 py-3 rounded bg-brand-primary text-black">Browse Jobs</Link>
        <Link to="/apply" className="px-6 py-3 rounded border">Apply</Link>
      </div>
    </section>
  )
}
