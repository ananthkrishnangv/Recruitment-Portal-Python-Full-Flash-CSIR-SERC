
import React, { useEffect, useState } from 'react'
import { api } from '../lib/api'
export default function Dashboard(){
  const [apps,setApps] = useState<any[]>([])
  useEffect(()=>{ api.get('/applications/mine').then(r=> setApps(r.data)) },[])
  return (
    <section>
      <h2 className="text-xl font-bold">Applicant Dashboard</h2>
      <p className="opacity-80">Track live status: DRAFT, SUBMITTED, UNDER_REVIEW, SELECTED, REJECTED.</p>
      <ul className="mt-4 space-y-2">
        {apps.map(a=> (
          <li key={a.id} className="p-3 rounded bg-brand-surface border border-white/10">
            <div className="flex items-center justify-between">
              <div>
                <div className="font-semibold">{a.applicationNo}</div>
                <div className="text-sm opacity-70">Status: {a.status}</div>
              </div>
              {a.submittedAt && <div className="text-xs opacity-60">Submitted: {a.submittedAt}</div>}
            </div>
          </li>
        ))}
      </ul>
      {apps.length===0 && <div className="mt-4 p-4 rounded bg-brand-surface">No applications yet.</div>}
    </section>
  )
}
