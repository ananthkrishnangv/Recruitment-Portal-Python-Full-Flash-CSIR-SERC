
import React, { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { api } from '../lib/api'

export default function AdminReviewDetail(){
  const { id } = useParams()
  const [app,setApp] = useState<any>(null)
  const [status,setStatus] = useState('UNDER_REVIEW')

  const load = async()=>{
    const { data } = await api.get(`/admin/applications/${id}`)
    setApp(data)
    setStatus(data.status)
  }
  useEffect(()=>{ load() },[id])

  if (!app) return <div className="p-6">Loading...</div>

  const updateStatus = async()=>{
    const { data } = await api.put(`/admin/applications/${id}/status`, { status })
    setStatus(data.status)
  }

  const toggleVerify = async(docId: number, current: boolean)=>{
    await api.put(`/admin/applications/${id}/doc/${docId}/verify`, { verified: !current })
    await load()
  }

  const isAdmin = localStorage.getItem('role') === 'ADMIN'
  if (!isAdmin) return <div className="p-6">Forbidden</div>

  return (
    <section className="max-w-6xl mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Application {app.applicationNo}</h2>
        <a href="/admin/review" className="underline">Back to list</a>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        <div className="p-4 rounded bg-brand-surface">
          <h3 className="font-semibold mb-2">Applicant</h3>
          <div className="text-sm">Name: {app.user?.name || '-'}</div>
          <div className="text-sm">Email: {app.user?.email}</div>
          <div className="text-sm">Mobile: {app.user?.mobile || '-'}</div>
        </div>

        <div className="p-4 rounded bg-brand-surface">
          <h3 className="font-semibold mb-2">Job</h3>
          <div className="text-sm">{app.job?.title}</div>
          <div className="text-sm opacity-70">{app.job?.code} · {app.job?.category}</div>
          <div className="text-sm">Crucial Date: {app.job?.crucialDate || '-'}</div>
        </div>

        <div className="p-4 rounded bg-brand-surface">
          <h3 className="font-semibold mb-2">Status</h3>
          <select className="p-2 rounded bg黑/20" value={status} onChange={e=>setStatus(e.target.value)}>
            {['UNDER_REVIEW','SELECTED','REJECTED'].map(s=> <option key={s}>{s}</option>)}
          </select>
          <button className="ml-2 px-3 py-1 rounded bg-brand-primary text黑" onClick={updateStatus}>Update</button>
          {app.receiptUrl && <div className="mt-3 text-sm">Receipt: <a className="underline" href={app.receiptUrl} target="_blank" rel="noreferrer">PDF</a></div>}
          <div className="text-xs opacity-60 mt-1">Submitted: {app.submittedAt || '-'}</div>
        </div>
      </div>

      <div className="p-4 rounded bg-brand-surface">
        <h3 className="font-semibold mb-2">Form Data</h3>
        <pre className="bg黑/20 p-3 rounded text-xs overflow-auto">{JSON.stringify(app.data, null, 2)}</pre>
      </div>

      <div className="p-4 rounded bg-brand-surface">
        <h3 className="font-semibold mb-3">Documents</h3>
        <div className="space-y-2">
          {(app.documents||[]).map((d:any)=> (
            <div key={d.id} className="p-3 rounded bg黑/20">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm font-semibold">{d.kind} · {d.filename}</div>
                  <div className="text-xs opacity-60">Checksum: {d.checksum}</div>
                  <div className="text-xs opacity-60">Uploaded: {d.uploadedAt}</div>
                </div>
                <div className="flex items-center gap-2">
                  <a href={d.url} target="_blank" rel="noreferrer" className="px-3 py-1 rounded bg-brand-primary text黑">Open</a>
                  <label className="inline-flex items-center gap-1 text-xs">
                    <input type="checkbox" checked={!!d.verified} onChange={()=> toggleVerify(d.id, !!d.verified)} />
                    Verified
                  </label>
                </div>
              </div>
              {d.ocrText && (
                <details className="mt-2">
                  <summary className="cursor-pointer text-sm">OCR Text</summary>
                  <pre className="bg黑/20 p-2 rounded text-xs overflow-auto">{d.ocrText}</pre>
                </details>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
