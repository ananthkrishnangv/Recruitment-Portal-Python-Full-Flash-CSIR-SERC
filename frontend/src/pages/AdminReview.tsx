
import React, { useEffect, useState } from 'react'
import { api } from '../lib/api'

export default function AdminReview(){
  const [items,setItems] = useState<any[]>([])
  const [q,setQ] = useState('')
  const [status,setStatus] = useState('')
  const [jobId,setJobId] = useState('')

  const load = async()=>{
    const params: any = {}
    if (q) params.q = q
    if (status) params.status = status
    if (jobId) params.jobId = jobId
    const { data } = await api.get('/admin/applications', { params })
    setItems(data.items||[])
  }
  useEffect(()=>{ load() },[])

  const statuses = ['', 'DRAFT','SUBMITTED','UNDER_REVIEW','SELECTED','REJECTED']

  const isAdmin = localStorage.getItem('role') === 'ADMIN'
  if (!isAdmin) return <div className="p-6">Forbidden: Admins only</div>

  const exportUrl = `/api/admin/applications/export.csv?q=${encodeURIComponent(q)}&status=${encodeURIComponent(status)}&jobId=${encodeURIComponent(jobId)}`

  return (
    <section className="max-w-6xl mx-auto p-6">
      <h2 className="text-2xl font-bold mb-4">Admin: Application Review</h2>
      <div className="grid md:grid-cols-5 gap-2 mb-4">
        <input className="p-2 rounded bg-brand-surface" placeholder="Search (App No / Title / Email)" value={q} onChange={e=>setQ(e.target.value)} />
        <select className="p-2 rounded bg-brand-surface" value={status} onChange={e=>setStatus(e.target.value)}>
          {statuses.map(s=> <option key={s} value={s}>{s||'Any status'}</option>)}
        </select>
        <input className="p-2 rounded bg-brand-surface" placeholder="Job ID" value={jobId} onChange={e=>setJobId(e.target.value)} />
        <button onClick={load} className="px-4 py-2 rounded bg-brand-primary text-black">Filter</button>
        <a className="px-4 py-2 rounded bg-green-600 text-white text-center" href={exportUrl} target="_blank" rel="noreferrer">Export CSV</a>
      </div>

      <table className="w-full text-sm">
        <thead className="opacity-70">
          <tr><th className="text-left">Application</th><th>Job</th><th>User</th><th>Status</th><th>Submitted</th><th></th></tr>
        </thead>
        <tbody>
          {items.map(a=> (
            <tr key={a.id} className="border-t border-white/10">
              <td>{a.applicationNo}</td>
              <td className="text-center">{a.jobTitle}</td>
              <td className="text-center">{a.userEmail}</td>
              <td className="text-center">{a.status}</td>
              <td className="text-center">{a.submittedAt || '-'}</td>
              <td className="text-right">
                <a href={`/admin/review/${a.id}`} className="px-3 py-1 rounded bg-brand-primary text-black">Open</a>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}
