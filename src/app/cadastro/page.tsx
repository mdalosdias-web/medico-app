'use client'
import { Suspense } from 'react'
import { useState } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

function CadastroForm() {
  const router = useRouter(); const params = useSearchParams(); const supabase = createClient()
  const [role, setRole] = useState<'medico'|'paciente'>((params.get('role') as any)||'paciente')
  const [step, setStep] = useState(1); const [loading, setLoading] = useState(false); const [error, setError] = useState('')
  const [form, setForm] = useState({full_name:'',email:'',password:'',cpf:'',phone:'',crm:'',specialty:''})
  const set = (k:string,v:string) => setForm(f=>({...f,[k]:v}))
  async function handleSubmit(e:React.FormEvent){
    e.preventDefault()
    if(step===1){setStep(2);return}
    setLoading(true);setError('')
    const {data,error:err}=await supabase.auth.signUp({email:form.email,password:form.password,options:{data:{full_name:form.full_name,role}}})
    if(err){setError(err.message);setLoading(false);return}
    if(data.user&&role==='medico') await supabase.from('profiles').update({crm:form.crm,specialty:form.specialty}).eq('id',data.user.id)
    router.push(role==='medico'?'/medico/dashboard':'/paciente/dashboard')
  }
  return (
    <div className="min-h-screen bg-stone-50 flex items-center justify-center p-6">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/" className="text-2xl font-semibold text-emerald-700">MedPrime</Link>
          <h1 className="text-2xl font-semibold text-stone-900 mt-4">Criar conta</h1>
          <p className="text-stone-500 text-sm mt-1">Passo {step} de 2</p>
        </div>
        <div className="flex gap-2 p-1 bg-stone-100 rounded-xl mb-6">
          {(['paciente','medico'] as const).map(r=>(
            <button key={r} type="button" onClick={()=>setRole(r)} className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-all ${role===r?'bg-white text-emerald-700 shadow-sm':'text-stone-500'}`}>{r==='paciente'?'Paciente':'Médico'}</button>
          ))}
        </div>
        <form onSubmit={handleSubmit} className="card p-6 flex flex-col gap-4">
          {step===1?(<>
            <div><label className="label">Nome completo</label><input className="input" placeholder="Dr. João Silva" value={form.full_name} onChange={e=>set('full_name',e.target.value)} required/></div>
            <div><label className="label">E-mail</label><input type="email" className="input" placeholder="joao@email.com" value={form.email} onChange={e=>set('email',e.target.value)} required/></div>
            <div><label className="label">Senha</label><input type="password" className="input" placeholder="mínimo 8 caracteres" value={form.password} onChange={e=>set('password',e.target.value)} required minLength={8}/></div>
          </>):(<>
            <div><label className="label">CPF</label><input className="input" placeholder="000.000.000-00" value={form.cpf} onChange={e=>set('cpf',e.target.value)}/></div>
            <div><label className="label">Telefone</label><input className="input" placeholder="(11) 99999-9999" value={form.phone} onChange={e=>set('phone',e.target.value)}/></div>
            {role==='medico'&&<><div><label className="label">CRM</label><input className="input" placeholder="CRM/SP 123456" value={form.crm} onChange={e=>set('crm',e.target.value)} required/></div><div><label className="label">Especialidade</label><input className="input" placeholder="Clínico Geral..." value={form.specialty} onChange={e=>set('specialty',e.target.value)} required/></div></>}
          </>)}
          {error&&<p className="text-red-600 text-sm">{error}</p>}
          <button type="submit" className="btn-primary justify-center py-3" disabled={loading}>{loading?'Criando...':step===1?'Continuar →':'Criar conta'}</button>
        </form>
        <p className="text-center text-sm text-stone-500 mt-4">Já tem conta? <Link href="/login" className="text-emerald-600 font-medium">Entrar</Link></p>
      </div>
    </div>
  )
}

export default function CadastroPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><p className="text-stone-500">Carregando...</p></div>}>
      <CadastroForm />
    </Suspense>
  )
      }
