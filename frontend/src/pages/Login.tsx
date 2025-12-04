
import React, { useState } from 'react'
import { api } from '../lib/api'
export default function Login(){
  const [email,setEmail] = useState('')
  const [password,setPassword] = useState('')
  const submit = async (e: React.FormEvent)=>{
    e.preventDefault()
    const { data } = await api.post('/auth/login',{ email, password })
    localStorage.setItem('token', data.token)
    localStorage.setItem('role', data.role)
    localStorage.setItem('name', data.name||'')
    location.href = '/'
  }
  return (
    <section className="max-w-md mx-auto p-6">
      <h2 className="text-2xl font-bold mb-4">Login</h2>
      <form onSubmit={submit} className="space-y-3">
        <input className="w-full p-2 rounded bg-brand-surface" placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} />
        <input type="password" className="w-full p-2 rounded bg-brand-surface" placeholder="Password" value={password} onChange={e=>setPassword(e.target.value)} />
        <button className="px-4 py-2 rounded bg-brand-primary text-black">Login</button>
      </form>
    </section>
  )
}
