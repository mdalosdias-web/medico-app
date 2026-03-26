'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
const nav = [{href:'/paciente/dashboard',icon:'◼',label:'Início'},{href:'/paciente/receitas',icon:'💊',label:'Receitas'},{href:'/paciente/chat',icon:'💬',label:'Chat'},{href:'/paciente/feedback',icon:'📊',label:'Saúde'}]
export default function PacienteLayout({children}:{children:React.ReactNode}) {
  const pathname=usePathname(); const router=useRouter(); const supabase=createClient()
  const [profile,setProfile]=useState<any>(null)
  useEffect(()=>{ supabase.auth.getUser().then(({data:{user}})=>{ if(!user)return; supabase.from('profiles').select('*').eq('id',user.id).single().then(({data})=>setProfile(data)) }) },[])
  const logout=async()=>{await supabase.auth.signOut();router.push('/login')}
  return (
    <div className="flex h-screen bg-stone-100 overflow-hidden">
      <aside className="flex flex-col w-60 bg-white border-r border-stone-200 shrink-0">
        <div className="px-5 py-5 border-b border-stone-100"><span className="text-lg font-semibold">MedPrime</span></div>
        <nav className="flex-1 px-3 py-4 flex flex-col gap-1">
          {nav.map(item=><Link key={item.href} href={item.href} className={`sidebar-item ${pathname===item.href?'active':''}`}><span>{item.icon}</span><span>{item.label}</span></Link>)}
        </nav>
        <div className="border-t border-stone-100 p-3 flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-stone-100 flex items-center justify-center text-sm font-semibold">{profile?.full_name?.charAt(0)||'P'}</div>
          <div className="flex-1 min-w-0"><p className="text-xs font-medium truncate">{profile?.full_name||'Paciente'}</p></div>
          <button onClick={logout} className="text-stone-400 hover:text-red-500 text-sm">↪</button>
        </div>
      </aside>
      <main className="flex-1 overflow-y-auto">{children}</main>
    </div>
  )
}