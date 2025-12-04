
import React, { useEffect, useState } from 'react'
import { api } from '../lib/api'

export default function AdminJobs(){
  const sp = new URLSearchParams(window.location.search)
  const editId = sp.get('id')

  const [title,setTitle] = useState('')
  const [category,setCategory] = useState('TECHNICIAN')
  const [labId,setLabId] = useState('')
  const [departmentId,setDepartmentId] = useState('')
  const [formId,setFormId] = useState('')
  const [openDate,setOpenDate] = useState('')
  const [closeDate,setCloseDate] = useState('')
  const [crucialDate,setCrucialDate] = useState('')
  const [code,setCode] = useState('')
  const [description,setDescription] = useState('')
  const [eligibility,setEligibility] = useState<any>({ ageMin:18, ageMax:28, relaxations:{ SC:5, ST:5, 'OBC-NCL':3, PwBD:10 }, cap:56 })

  const [labs,setLabs] = useState<any[]>([])
  const [depts,setDepts] = useState<any[]>([])
  const [forms,setForms] = useState<any[]>([])

  useEffect(()=>{ (async()=>{
    const l = await api.get('/labs'); setLabs(l.data)
    const d = await api.get('/departments'); setDepts(d.data)
    const f = await api.get('/forms'); setForms(f.data)
    if (editId) { const r = await api.get(`/jobs/${editId}`); const j = r.data; setTitle(j.title); setCategory(j.category); setCode(j.code||''); setDescription(j.description||''); setCrucialDate(j.crucialDate?.slice(0,10)||'') }
  })() },[editId])

  const save = async()=>{
    const payload = { id: editId? Number(editId): undefined, title, category, lab_id: labId||null, department_id: departmentId||null, form_id: formId||null, open_date: openDate||null, close_date: closeDate||null, crucial_date: crucialDate||null, code, description, eligibility }
    const { data } = await api.post('/admin/jobs', payload)
    alert('Saved Job ID: '+data.id)
  }

  const isAdmin = localStorage.getItem('role') === 'ADMIN'
  if (!isAdmin) return <div className="p-6">Forbidden: Admins only</div>

  return (
    <section className="max-w-3xl mx-auto p-6 space-y-3">
      <h2 className="text-2xl font-bold">Admin: Create/Edit Job</h2>
      <input className="w-full p-2 rounded bg-brand-surface" placeholder="Title" value={title} onChange={e=>setTitle(e.target.value)} />
      <select className="w-full p-2 rounded bg-brand-surface" value={category} onChange={e=>setCategory(e.target.value)}>
        {['TECHNICIAN','TECHNICAL_ASSISTANT','TECHNICAL_OFFICER','SCIENTIST'].map(x=> <option key={x}>{x}</option>)}
      </select>
      <label>Lab</label>
      <select className="w-full p-2 rounded bg-brand-surface" value={labId} onChange={e=>setLabId(e.target.value)}>
        <option value="">(none)</option>
        {labs.map((l:any)=> <option key={l.id} value={l.id}>{l.name}</option>)}
      </select>
      <label>Department</label>
      <select className="w-full p-2 rounded bg-brand-surface" value={departmentId} onChange={e=>setDepartmentId(e.target.value)}>
        <option value="">(none)</option>
        {depts.map((d:any)=> <option key={d.id} value={d.id}>{d.name}</option>)}
      </select>
      <label>Form</label>
      <select className="w-full p-2 rounded bg-brand-surface" value={formId} onChange={e=>setFormId(e.target.value)}>
        <option value="">(default by category)</option>
        {forms.map((f:any)=> <option key={f.id} value={f.id}>{f.name}</option>)}
      </select>
      <div className="grid grid-cols-3 gap-2">
        <div>
          <label>Open Date</label>
          <input type="date" className="w-full p-2 rounded bg-brand-surface" value={openDate} onChange={e=>setOpenDate(e.target.value)} />
        </div>
        <div>
          <label>Close Date</label>
          <input type="date" className="w-full p-2 rounded bg-brand-surface" value={closeDate} onChange={e=>setCloseDate(e.target.value)} />
        </div>
        <div>
          <label>Crucial Date</label>
          <input type="date" className="w-full p-2 rounded bg-brand-surface" value={crucialDate} onChange={e=>setCrucialDate(e.target.value)} />
        </div>
      </div>
      <input className="w-full p-2 rounded bg-brand-surface" placeholder="Code (e.g., SERC/TECH/2025-11-11-001)" value={code} onChange={e=>setCode(e.target.value)} />
      <textarea className="w-full p-2 rounded bg-brand-surface" placeholder="Description" value={description} onChange={e=>setDescription(e.target.value)} />
      <label className="block font-semibold mt-2">Eligibility JSON</label>
      <textarea className="w-full p-2 rounded bg-brand-surface text-xs" rows={6} value={JSON.stringify(eligibility,null,2)} onChange={e=>{ try { setEligibility(JSON.parse(e.target.value)) } catch { } }} />

      <button onClick={save} className="px-4 py-2 rounded bg-brand-primary text黑">Save Job</button>
    </section>
  )
}
