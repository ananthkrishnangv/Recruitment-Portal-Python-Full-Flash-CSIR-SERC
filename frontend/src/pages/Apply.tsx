
import React, { useEffect, useState } from 'react'
import axios from 'axios'

function evalConds(conds: any[]|undefined, values: Record<string,any>){
  if (!conds || !conds.length) return true
  return conds.every(c=>{
    const v = values[c.field]
    switch(c.op){ case 'eq': return v===c.value; case 'ne': return v!==c.value; case 'gt': return +v>(+c.value); case 'lt': return +v<(+c.value); default: return true }
  })
}

export default function Apply(){
  const sp = new URLSearchParams(window.location.search)
  const jobId = sp.get('jobId')
  const [job,setJob] = useState<any>(null)
  const [form,setForm] = useState<any>(null)
  const [app,setApp] = useState<any>(null)
  const [values,setValues] = useState<Record<string,any>>({})
  const steps = form?.steps?.steps||[]
  const requiredDocs: string[] = form?.requiredDocs||[]
  const [active,setActive] = useState(0)
  const [elig,setElig] = useState<any>(null)

  useEffect(()=>{ (async()=>{
    if(!jobId) return
    const j = (await axios.get(`/api/jobs/${jobId}`)).data
    setJob(j)
    let formId = j.formId
    if (!formId) {
      const all = (await axios.get('/api/forms')).data
      const fallback = all.find((f:any)=> f.type===j.category)
      formId = fallback?.id
    }
    if (formId) setForm((await axios.get(`/api/forms/${formId}`)).data)
    const draft = (await axios.post('/api/applications',{ jobId }, { headers:{ Authorization: `Bearer ${localStorage.getItem('token')||''}` } }))
    setApp(draft.data)
  })() },[jobId])

  const next = async()=>{ await axios.put(`/api/applications/${app.id}`,{ data: values }, { headers:{ Authorization: `Bearer ${localStorage.getItem('token')||''}` } }); setActive(x=>Math.min(x+1, steps.length)) }
  const back = ()=> setActive(x=>Math.max(x-1,0))
  const submit = async()=>{
    const present = Object.keys(values).filter(k=> typeof values[k]==='string' && values[k].startsWith('http'))
    const missing = requiredDocs.filter(rd=> !present.some(p=> p.toUpperCase()===rd))
    if (missing.length) return alert('Missing documents: '+missing.join(', '))
    const res = await axios.post(`/api/applications/${app.id}/submit`, {}, { headers:{ Authorization: `Bearer ${localStorage.getItem('token')||''}` } })
    alert('Submitted. Receipt: '+res.data.url)
  }
  const runElig = async()=>{
    const dob = values['dob'] || values['dateOfBirth']
    const category = values['category'] || 'UR'
    const r = await axios.post(`/api/applications/${app?.id}/eligibility`,{ dob, category }, { headers:{ Authorization: `Bearer ${localStorage.getItem('token')||''}` } })
    setElig(r.data)
  }

  const handleFile = async (file: File, fieldId: string)=>{
    const fd = new FormData()
    fd.append('file', file)
    fd.append('kind', fieldId.toUpperCase())
    fd.append('ocr', 'true')
    const res = await axios.post(`/api/applications/${app.id}/upload`, fd, { headers:{ Authorization: `Bearer ${localStorage.getItem('token')||''}` } })
    setValues(v=> ({ ...v, [fieldId]: res.data.url }))
  }

  const Field = (f:any)=>{
    const visible = evalConds(f.showWhen, values)
    if(!visible) return null
    const required = f.required || evalConds(f.requireWhen, values)
    switch(f.type){
      case 'text': return <input className="w-full p-2 rounded bg-brand-surface" placeholder={f.label} value={values[f.id]||''} onChange={e=> setValues({ ...values, [f.id]: e.target.value })} />
      case 'textarea': return <textarea className="w-full p-2 rounded bg-brand-surface" placeholder={f.label} value={values[f.id]||''} onChange={e=> setValues({ ...values, [f.id]: e.target.value })} />
      case 'number': return <input type="number" className="w-full p-2 rounded bg-brand-surface" placeholder={f.label} value={values[f.id]||''} onChange={e=> setValues({ ...values, [f.id]: e.target.value })} />
      case 'date': return <input type="date" className="w-full p-2 rounded bg-brand-surface" value={values[f.id]||''} onChange={e=> setValues({ ...values, [f.id]: e.target.value })} />
      case 'select': return (
        <select className="w-full p-2 rounded bg-brand-surface" value={values[f.id]||''} onChange={e=> setValues({ ...values, [f.id]: e.target.value })}>
          {(f.options||[]).map((o:string)=> <option key={o} value={o}>{o}</option>)}
        </select>
      )
      case 'checkbox': return (
        <label className="inline-flex items-center gap-2"><input type="checkbox" checked={!!values[f.id]} onChange={e=> setValues({ ...values, [f.id]: e.target.checked })} /> {f.label}</label>
      )
      case 'file': return <input type="file" onChange={e=>{ const file=e.target.files?.[0]; if(file) handleFile(file,f.id) }} />
      default: return null
    }
  }

  if(!job || !form) return <div>Loading...</div>

  return (
    <section>
      <h2 className="text-xl font-bold">Apply: {job.title}</h2>
      {active < steps.length ? (
        <div className="mt-4 space-y-3">
          {(steps[active].fields||[]).map((f:any)=> (
            <div key={f.id}><Field {...f} /></div>
          ))}
          <div className="flex justify-between">
            <button onClick={back} className="px-4 py-2 rounded border" disabled={active===0}>Back</button>
            <button onClick={next} className="px-4 py-2 rounded bg-brand-primary text-black">Save & Next</button>
          </div>
        </div>
      ) : (
        <div className="mt-4 space-y-2">
          <pre className="bg-black/20 p-3 rounded text-xs overflow-auto">{JSON.stringify(values,null,2)}</pre>
          <div className="p-3 rounded bg-black/20">
            <div className="flex items-center justify-between">
              <div>Eligibility (DoPT-like age on crucial date)</div>
              <button onClick={runElig} className="px-3 py-1 rounded bg-brand-secondary text-black">Run Check</button>
            </div>
            {elig && (<div className="mt-2 text-sm">Age: {elig.age} — {elig.ageOk ? 'Eligible' : 'Not eligible'}
              {elig.notes?.length ? (<ul className="list-disc ml-6">{elig.notes.map((n:any,i:number)=> <li key={i}>{n}</li>)}</ul>) : null}
            </div>)}
          </div>
          <div className="flex justify-between">
            <button onClick={()=>setActive(steps.length-1)} className="px-4 py-2 rounded border">Back</button>
            <button onClick={submit} className="px-4 py-2 rounded bg-green-600 text-white">Submit Application</button>
          </div>
        </div>
      )}
    </section>
  )
}
