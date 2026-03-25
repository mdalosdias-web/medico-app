'use client'
import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
export default function LoginPage() {
  const router=useRouter(); const supabase=createClient()
  const [email,setEmail]=useState(''); const [password,setPassword]=useState('')
  const [loading,setLoading]=useState(false); const [error,setError]=useState('')
  async function handleLogin(e: React.FormEvent) {
    e.preventDefault(); setLoading(true); setError('')
    const {data,error:err}=await supabase.auth.signInWithPassword({email,password})
    if(err){setError('E-mail ou senha incorretos.');setLoading(false);return}
    const {data:p}=await supabase.from('profiles').select('role').eq('id',data.user.id).single()
    router.push(p?.role==='medico'?'/medico/dashboard':'/paciente/dashboard')
  }
  return (<div className="min-h-screen bg-stone-50 flex items-center justify-center p-8"><div className="w-full max-w-sm"><h1 className="text-3xl font-semibold mb-8">Entrar no MedPrime</h1><form onSubmit={handleLogin} className="flex flex-col gap-4"><div><label className="label">E-mail</label><input type="email" className="input" value={email} onChange={e=>setEmail(e.target.value)} required/></div><div><label className="label">Senha</label><input type="password" className="input" value={password} onChange={e=>setPassword(e.target.value)} required/></div>{error&&<p className="text-red-600 text-sm">{error}</p>}<button className="btn-primary justify-center py-3" disabled={loading}>{loading?'Entrando...':'Entrar'}</button></form><p className="text-center text-sm text-stone-500 mt-4">Sem conta? <Link href="/cadastro" className="text-brand-600">Cadastre-se</Link></p></div></div>)
}