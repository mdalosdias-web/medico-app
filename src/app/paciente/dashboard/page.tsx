'use client'
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'
export default function PacienteDashboard() {
  const supabase = createClient()
  const [profile, setProfile] = useState<any>(null)
  const [prescriptions, setPrescriptions] = useState<any[]>([])
  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      const { data: p } = await supabase.from('profiles').select('*').eq('id', user.id).single()
      setProfile(p)
      const { data: pr } = await supabase.from('prescriptions').select('*, doctor:doctor_id(*)').eq('patient_id', user.id).order('created_at', { ascending: false }).limit(3)
      setPrescriptions((pr as any) || [])
    }
    load()
  }, [])
  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Bom dia' : hour < 18 ? 'Boa tarde' : 'Boa noite'
  return (
    <div className="p-8 max-w-4xl mx-auto">
      <h1 className="text-3xl font-semibold text-stone-900 mb-2">{greeting}, {profile?.full_name?.split(' ')[0] || 'Paciente'} 😊</h1>
      <div className="grid md:grid-cols-2 gap-6 mt-6">
        <div className="bg-white rounded-2xl border border-stone-200 p-6">
          <h2 className="font-medium mb-4">Receitas recentes</h2>
          {prescriptions.length === 0 ? (
            <p className="text-stone-400 text-sm">Nenhuma receita ainda</p>
          ) : prescriptions.map(pr => (
            <div key={pr.id} className="flex items-center gap-3 p-3 bg-stone-50 rounded-xl mb-2">
              <span className="text-xl">💊</span>
              <div><p className="text-xs font-medium">Dr. {pr.doctor?.full_name}</p><p className="text-xs text-stone-400">{pr.medications?.length} medicamento(s)</p></div>
            </div>
          ))}
          <Link href="/paciente/receitas" className="inline-flex items-center gap-2 mt-3 text-sm text-green-600 hover:underline">Ver todas →</Link>
        </div>
        <div className="bg-white rounded-2xl border border-stone-200 p-6">
          <h2 className="font-medium mb-4">Como você está?</h2>
          <p className="text-stone-500 text-sm mb-4">Registre seu bem-estar para que seu médico acompanhe.</p>
          <Link href="/paciente/feedback/novo" className="inline-flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white font-medium px-4 py-2.5 rounded-xl text-sm">📊 Registrar hoje</Link>
        </div>
      </div>
    </div>
  )
}