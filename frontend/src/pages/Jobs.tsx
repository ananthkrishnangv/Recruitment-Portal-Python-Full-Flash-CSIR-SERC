
import React, { useEffect, useState } from 'react'
import axios from 'axios'
export default function Jobs(){
  const [items,setItems] = useState<any[]>([])
  useEffect(()=>{ axios.get('/api/jobs').then(r=> setItems(r.data.items)) },[])
  return (
    <section>
      <h2 className="text-xl font-bold mb-4">Open Positions</h2>
      <ul className="space-y-3">
        {items.map(j=> (
          <li key={j.id} className="p-4 rounded bg-brand-surface border border-white/10 flex justify-between">
            <div>
              <div className="font-semibold">{j.title}</div>
              <div className="text-sm opacity-70">{j.code} · {j.category}</div>
            </div>
            <a href={`/apply?jobId=${j.id}`} className="px-4 py-2 rounded bg-brand-primary text-black">Apply</a>
          </li>
        ))}
      </ul>
    </section>
  )
}
