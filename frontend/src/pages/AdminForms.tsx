
import React, { useEffect, useState } from 'react'
import { api } from '../lib/api'

type Field = { id:string; type:string; label:string; required?:boolean; placeholder?:string; options?:string[]; accept?:string; showWhen?:any[]; requireWhen?:any[] }
type Step  = { key:string; title:string; fields: Field[] }

const ACTION_BTN = "px-3 py-1 rounded bg-brand-primary text-black"

function evalConds(conds: any[]|undefined, values: Record<string,any>){
  if (!conds || !conds.length) return true
  return conds.every(c=>{
    const v = values[c.field]
    switch(c.op){ case 'eq': return v===c.value; case 'ne': return v!==c.value; case 'gt': return +v>(+c.value); case 'lt': return +v<(+c.value); default: return true }
  })
}

function FieldRenderer({ f, values, setValues }:{ f:Field; values:Record<string,any>; setValues:(v:any)=>void }){
  const visible = evalConds(f.showWhen, values)
  if(!visible) return null
  const common = "w-full p-2 rounded bg-brand-surface"
  switch(f.type){
    case 'text': return <input className={common} placeholder={f.label} value={values[f.id]||''} onChange={e=> setValues({ ...values, [f.id]: e.target.value })} />
    case 'textarea': return <textarea className={common} placeholder={f.label} value={values[f.id]||''} onChange={e=> setValues({ ...values, [f.id]: e.target.value })} />
    case 'number': return <input type="number" className={common} placeholder={f.label} value={values[f.id]||''} onChange={e=> setValues({ ...values, [f.id]: e.target.value })} />
    case 'date': return <input type="date" className={common} value={values[f.id]||''} onChange={e=> setValues({ ...values, [f.id]: e.target.value })} />
    case 'select': return (
      <select className={common} value={values[f.id]||''} onChange={e=> setValues({ ...values, [f.id]: e.target.value })}>
        {(f.options||[]).map((o)=> <option key={o} value={o}>{o}</option>)}
      </select>
    )
    case 'checkbox': return (
      <label className="inline-flex items-center gap-2"><input type="checkbox" checked={!!values[f.id]} onChange={e=> setValues({ ...values, [f.id]: e.target.checked })} /> {f.label}</label>
    )
    case 'file': return <input type="file" disabled title="Preview mode: file input disabled" />
    default: return null
  }
}

export default function AdminForms(){
  const isAdmin = localStorage.getItem('role') === 'ADMIN'
  const [forms,setForms] = useState<any[]>([])
  const [selected,setSelected] = useState<any|null>(null)
  const [steps,setSteps] = useState<Step[]>([])
  const [requiredDocs,setRequiredDocs] = useState<string[]>([])
  const [newFormName,setNewFormName] = useState('')
  const [newFormType,setNewFormType] = useState('TECHNICIAN')

  const [previewValues,setPreviewValues] = useState<Record<string,any>>({})
  const [previewStep,setPreviewStep] = useState(0)

  const load = async()=>{ const r = await api.get('/forms'); setForms(r.data) }
  useEffect(()=>{ load() },[])

  const openForm = async (id:number)=>{ const r = await api.get(`/forms/${id}`); const f = r.data; setSelected(f); setSteps(f.steps?.steps||[]); setRequiredDocs(f.requiredDocs||[]); setPreviewValues({}); setPreviewStep(0) }

  const createForm = async()=>{ await api.post('/forms',{ name:newFormName, type:newFormType, version:1, steps:{ steps:[] }, requiredDocs:[] }); setNewFormName(''); setNewFormType('TECHNICIAN'); load() }

  const saveForm = async()=>{ if (!selected) return; await api.put(`/forms/${selected.id}`,{ steps:{ steps }, requiredDocs }); alert('Saved') }

  const deleteForm = async(id:number)=>{ if (confirm('Delete form?')) { await api.delete(`/forms/${id}`); if (selected?.id===id) { setSelected(null); setSteps([]); setRequiredDocs([]); } load() } }

  const addStep = ()=> setSteps([...steps, { key: `s${Date.now()}`, title: 'New Step', fields: [] }])
  const addField = (sidx:number)=>{ const next=[...steps]; next[sidx].fields.push({ id:`f${Date.now()}`, type:'text', label:'New Field', required:false }); setSteps(next) }

  const fieldTypes = ['text','textarea','number','date','select','checkbox','file']

  if (!isAdmin) return <div className="p-6">Forbidden: Admins only</div>

  return (
    <section className="max-w-6xl mx-auto p-6">
      <h2 className="text-2xl font-bold mb-4">Admin: Form Builder (with Preview)</h2>
      <div className="grid xl:grid-cols-3 gap-6">
        <div>
          <h3 className="font-semibold mb-2">Forms</h3>
          <div className="space-y-2">
            {forms.map((f:any)=> (
              <div key={f.id} className="p-2 rounded bg-brand-surface flex items-center justify-between">
                <div>
                  <div className="font-semibold">{f.name}</div>
                  <div className="text-xs opacity-70">{f.type} · v{f.version}</div>
                </div>
                <div className="space-x-2">
                  <button className={ACTION_BTN} onClick={()=>openForm(f.id)}>Edit</button>
                  <button className="px-3 py-1 rounded bg-red-600 text-white" onClick={()=>deleteForm(f.id)}>Delete</button>
                </div>
              </div>
            ))}
            <div className="mt-4 p-3 rounded bg-brand-surface space-y-2">
              <input className="w-full p-2 rounded bg-black/20" placeholder="Form Name" value={newFormName} onChange={e=>setNewFormName(e.target.value)} />
              <select className="w-full p-2 rounded bg-black/20" value={newFormType} onChange={e=>setNewFormType(e.target.value)}>
                {['TECHNICIAN','TECHNICAL_ASSISTANT','TECHNICAL_OFFICER','SCIENTIST'].map(t=> <option key={t}>{t}</option>)}
              </select>
              <button className={ACTION_BTN} onClick={createForm}>Create Form</button>
            </div>
          </div>
        </div>

        <div className="xl:col-span-1">
          {selected ? (
            <div>
              <h3 className="font-semibold mb-2">Editing: {selected.name}</h3>
              <button className={ACTION_BTN} onClick={addStep}>Add Step</button>
              <div className="space-y-4 mt-3">
                {steps.map((s, sidx)=> (
                  <div key={s.key} className="p-4 rounded bg-brand-surface border border-white/10">
                    <div className="grid md:grid-cols-2 gap-2 mb-2">
                      <input className="p-2 rounded bg-black/20" value={s.title} onChange={e=>{ const n=[...steps]; n[sidx].title=e.target.value; setSteps(n) }} />
                      <input className="p-2 rounded bg-black/20" value={s.key} onChange={e=>{ const n=[...steps]; n[sidx].key=e.target.value; setSteps(n) }} />
                    </div>
                    <button className={ACTION_BTN} onClick={()=>addField(sidx)}>Add Field</button>
                    <div className="grid md:grid-cols-2 gap-3 mt-3">
                      {s.fields.map((f, fidx)=> (
                        <div key={f.id} className="p-3 rounded bg-black/20 space-y-2">
                          <div className="grid grid-cols-2 gap-2">
                            <input className="p-2 rounded bg-black/30" placeholder="Label" value={f.label} onChange={e=>{ const n=[...steps]; n[sidx].fields[fidx].label=e.target.value; setSteps(n) }} />
                            <select className="p-2 rounded bg-black/30" value={f.type} onChange={e=>{ const n=[...steps]; n[sidx].fields[fidx].type=e.target.value; setSteps(n) }}>
                              {fieldTypes.map(t=> <option key={t}>{t}</option>)}
                            </select>
                            <input className="p-2 rounded bg-black/30" placeholder="Placeholder" value={f.placeholder||''} onChange={e=>{ const n=[...steps]; n[sidx].fields[fidx].placeholder=e.target.value; setSteps(n) }} />
                            <label className="flex items-center gap-2"><input type="checkbox" checked={!!f.required} onChange={e=>{ const n=[...steps]; n[sidx].fields[fidx].required=e.target.checked; setSteps(n) }} /> Required</label>
                            {f.type==='select' && (
                              <input className="p-2 rounded bg-black/30 col-span-2" placeholder="Options comma separated" value={(f.options||[]).join(',')} onChange={e=>{ const n=[...steps]; n[sidx].fields[fidx].options=e.target.value.split(',').map(x=>x.trim()); setSteps(n) }} />
                            )}
                            {f.type==='file' && (
                              <input className="p-2 rounded bg-black/30 col-span-2" placeholder="Accept e.g. image/*,application/pdf" value={f.accept||''} onChange={e=>{ const n=[...steps]; n[sidx].fields[fidx].accept=e.target.value; setSteps(n) }} />
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-6 p-4 rounded bg-brand-surface">
                <h4 className="font-semibold mb-2">Required Documents</h4>
                <DocEditor docs={requiredDocs} onChange={setRequiredDocs} />
              </div>

              <button className="px-6 py-2 rounded bg-green-600" onClick={saveForm}>Save Form</button>
            </div>
          ) : (
            <div className="p-6 rounded bg-brand-surface">Select a form to edit or create a new one.</div>
          )}
        </div>

        <div>
          <h3 className="font-semibold mb-2">Preview</h3>
          {steps.length > 0 ? (
            <div className="p-4 rounded bg-brand-surface border border-white/10">
              <div className="flex gap-2 mb-3">
                {steps.map((s, i)=> (
                  <button key={s.key} className={`px-3 py-1 rounded ${i===previewStep ? 'bg-brand-primary text-black' : 'bg-black/30'}`} onClick={()=> setPreviewStep(i)}>
                    {s.title || `Step ${i+1}`}
                  </button>
                ))}
              </div>
              {(steps[previewStep]?.fields||[]).map((f)=> (
                <div key={f.id} className="mb-3">
                  <FieldRenderer f={f} values={previewValues} setValues={setPreviewValues} />
                </div>
              ))}
              <pre className="bg-black/20 p-2 rounded text-xs overflow-auto">{JSON.stringify(previewValues, null, 2)}</pre>
            </div>
          ) : (
            <div className="p-4 rounded bg-black/30">Add steps & fields to preview.</div>
          )}
        </div>
      </div>
    </section>
  )
}

function DocEditor({ docs, onChange }:{ docs:string[]; onChange:(d:string[])=>void }){
  const [newDoc,setNewDoc] = useState('')
  return (
    <div>
      <div className="flex gap-2">
        <input className="p-2 rounded bg黑/20" placeholder="e.g., PHOTO, SIGNATURE, ID_PROOF" value={newDoc} onChange={e=>setNewDoc(e.target.value)} />
        <button className="px-3 py-1 rounded bg-brand-primary text黑" onClick={()=>{ if(newDoc){ onChange([ ...docs, newDoc.toUpperCase() ]); setNewDoc('') } }}>Add</button>
      </div>
      <div className="mt-2 flex flex-wrap gap-2">
        {docs.map((d,i)=> (
          <span key={i} className="px-2 py-1 rounded bg黑/20">{d} <button className="ml-1 text-red-400" onClick={()=> onChange(docs.filter((x,idx)=> idx!==i))}>×</button></span>
        ))}
      </div>
    </div>
  )
}
