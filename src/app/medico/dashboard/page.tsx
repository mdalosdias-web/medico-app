'use client'
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'
export default function MedicoDashboard() {
  const supabase = createClient()
  const [profile, setProfile] = useState<any>(null)
  const [stats, setStats] = useState({ patients: 0, prescriptions: 0 })
  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      const { data: p } = await supabase.from('profiles').select('*').eq('id', user.id).single()
      setProfile(p)
      const { data: dp } = await supabase.from('doctor_patients').select('*').eq('doctor_id', user.id)
      const { data: pr } = await supabase.from('prescriptions').select('id').eq('doctor_id', user.id)
      setStats({ patients: dp?.length || 0, prescriptions: pr?.length || 0 })
    }
    load()
  }, [])
  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Bom dia' : hour < 18 ? 'Boa tarde' : 'Boa noite'
  return (
    <div className="p-8 max-w-4xl mx-auto">
      <h1 className="text-3xl font-semibold text-stone-900 mb-2">{greeting}, {profile?.full_name?.split(' ')[0] || 'Dr.'} 👋</h1>
      <div className="grid grid-cols-2 gap-4 mt-6">
        <div className="bg-white rounded-2xl border border-stone-200 p-5">
          <div className="text-3xl font-semibold text-green-600">{stats.patients}</div>
          <p className="text-xs text-stone-500 mt-1">Pacientes</p>
        </div>
        <div className="bg-white rounded-2xl border border-stone-200 p-5">
          <div className="text-3xl font-semibold text-blue-600">{stats.prescriptions}</div>
          <p className="text-xs text-stone-500 mt-1">Receitas emitidas</p>
        </div>
      </div>
      <div className="mt-8 bg-white rounded-2xl border border-stone-200 p-6">
        <h2 className="font-medium text-stone-800 mb-4">Ações rápidas</h2>
        <div className="flex flex-col gap-2">
          <Link href="/medico/receitas/nova" className="inline-flex items-center gap-2 px-4 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-sm hover:bg-stone-100 transition-colors">💊 Nova receita</Link>
          <Link href="/medico/chat" className="inline-flex items-center gap-2 px-4 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-sm hover:bg-stone-100 transition-colors">💬 Abrir chat</Link>
        </div>
      </div>
    </div>
  )
}