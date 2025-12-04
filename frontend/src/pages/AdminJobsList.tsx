
import React, { useEffect, useState } from 'react'
import axios from 'axios'

export default function AdminJobsList(){
  const [items,setItems] = useState<any[]>([])
  const [q,setQ] = useState('')
  const [category,setCategory] = useState('')
  const [status,setStatus] = useState('')

  const load = async()=>{
    const params: any = {}
    if (q) params.q = q
    if (category) params.category = category
    if (status) params.status = status
    const { data } = await axios.get('/api/jobs', { params })
    setItems(data.items||[])
  }
  useEffect(()=>{ load() },[])

  const categories = ['', 'TECHNICIAN','TECHNICAL_ASSISTANT','TECHNICAL_OFFICER','SCIENTIST']
  const statuses = ['', 'OPEN','CLOSED']

  const isAdmin = localStorage.getItem('role') === 'ADMIN'
  if (!isAdmin) return <div className="p-6">Forbidden: Admins only</div>

  return (
    <section className="max-w-5xl mx-auto p-6">
      <h2 className="text-2xl font-bold mb-4">Admin: Jobs List</h2>
      <div className="grid md:grid-cols-5 gap-2 mb-4">
        <input className="p-2 rounded bg-brand-surface" placeholder="Search" value={q} onChange={e=>setQ(e.target.value)} />
        <select className="p-2 rounded bg-brand-surface" value={category} onChange={e=>setCategory(e.target.value)}>
          {categories.map(c=> <option key={c} value={c}>{c||'All categories'}</option>)}
        </select>
        <select className="p-2 rounded bg-brand-surface" value={status} onChange={e=>setStatus(e.target.value)}>
          {statuses.map(s=> <option key={s} value={s}>{s||'All statuses'}</option>)}
        </select>
        <button onClick={load} className="px-4 py-2 rounded bg-brand-primary text-black">Filter</button>
        <a className="px-4 py-2 rounded bg-green-600 text-white text-center" href={`/api/admin/applications/export.csv?q=${encodeURIComponent(q)}&status=${encodeURIComponent(status)}&jobId=${encodeURIComponent('')}`} target="_blank" rel="noreferrer">Export Apps CSV</a>
      </div>
      <table className="w-full text-sm">
        <thead className="opacity-70"><tr><th className="text-left">Title</th><th>Code</th><th>Category</th><th>Status</th><th></th></tr></thead>
        <tbody>
          {items.map(j=> (
            <tr key={j.id} className="border-t border-white/10">
              <td>{j.title}</td>
              <td className="text-center">{j.code}</td>
              <td className="text-center">{j.category}</td>
              <td className="text-center">{j.status}</td>
              <td className="text-right">
                <a href={`/admin/jobs?id=${j.id}`} className="px-3 py-1 rounded bg-brand-primary text-black">Edit</a>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}
