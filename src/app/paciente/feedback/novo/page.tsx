'use client'
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
const SYMPTOMS = ['Dor de cabeça','Náusea','Tontura','Fadiga','Insônia','Falta de ar','Dor muscular','Febre','Ansiedade']
export default function NovoFeedback() {
  const router = useRouter(); const supabase = createClient()
  const [doctors, setDoctors] = useState<any[]>([])
  const [selectedDoctor, setSelectedDoctor] = useState('')
  const [wellbeing, setWellbeing] = useState(7)
  const [symptoms, setSymptoms] = useState<string[]>([])
  const [notes, setNotes] = useState('')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      const { data: dp } = await supabase.from('doctor_patients').select('doctor_id').eq('patient_id', user.id)
      if (dp?.length) {
        const { data: docs } = await supabase.from('profiles').select('*').in('id', dp.map((d: any) => d.doctor_id))
        setDoctors(docs || [])
        if (docs?.length === 1) setSelectedDoctor(docs[0].id)
      }
    }
    load()
  }, [])
  const toggleSymptom = (s: string) => setSymptoms(prev => prev.includes(s) ? prev.filter(x => x !== s) : [...prev, s])
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault(); if (!selectedDoctor) return; setLoading(true)
    const { data: { user } } = await supabase.auth.getUser()
    await supabase.from('patient_feedback').insert({ doctor_id: selectedDoctor, patient_id: user!.id, wellbeing_score: wellbeing, symptoms, notes })
    setSuccess(true); setTimeout(() => router.push('/paciente/dashboard'), 1500); setLoading(false)
  }
  if (success) return <div className="p-8 flex items-center justify-center min-h-[60vh]"><div className="text-center"><div className="text-5xl mb-4">✅</div><h2 className="text-2xl font-semibold">Registrado!</h2></div></div>
  return (
    <div className="p-8 max-w-2xl mx-auto">
      <button onClick={() => router.back()} className="text-stone-500 text-sm mb-6 flex items-center gap-1">← Voltar</button>
      <h1 className="text-3xl font-semibold text-stone-900 mb-6">Como você está hoje?</h1>
      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        {doctors.length > 1 && (
          <div className="bg-white rounded-2xl border border-stone-200 p-6">
            <label className="block text-xs font-medium text-stone-500 mb-1.5 uppercase tracking-wide">Para qual médico?</label>
            <select className="w-full bg-stone-50 border border-stone-200 rounded-xl px-4 py-3 text-sm outline-none" value={selectedDoctor} onChange={e => setSelectedDoctor(e.target.value)} required>
              <option value="">Selecione...</option>
              {doctors.map(d => <option key={d.id} value={d.id}>{d.full_name}</option>)}
            </select>
          </div>
        )}
        <div className="bg-white rounded-2xl border border-stone-200 p-6">
          <h2 className="font-medium mb-4">Bem-estar geral (1-10)</h2>
          <div className="flex items-center gap-4">
            <span className="text-xs text-stone-400">1</span>
            <input type="range" min={1} max={10} value={wellbeing} onChange={e => setWellbeing(Number(e.target.value))} className="flex-1" />
            <span className="text-xs text-stone-400">10</span>
          </div>
          <div className="text-center mt-3 text-3xl font-semibold text-green-600">{wellbeing}</div>
        </div>
        <div className="bg-white rounded-2xl border border-stone-200 p-6">
          <h2 className="font-medium mb-4">Sintomas</h2>
          <div className="flex flex-wrap gap-2">
            {SYMPTOMS.map(s => (
              <button key={s} type="button" onClick={() => toggleSymptom(s)} className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${symptoms.includes(s) ? 'bg-green-600 text-white border-green-600' : 'bg-white text-stone-600 border-stone-200'}`}>{s}</button>
            ))}
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-stone-200 p-6">
          <label className="block text-xs font-medium text-stone-500 mb-1.5 uppercase tracking-wide">Observações</label>
          <textarea className="w-full bg-stone-50 border border-stone-200 rounded-xl px-4 py-3 text-sm outline-none resize-none min-h-[80px]" value={notes} onChange={e => setNotes(e.target.value)} />
        </div>
        <button type="submit" className="bg-green-600 hover:bg-green-700 text-white font-medium px-5 py-3 rounded-xl text-sm" disabled={loading || !selectedDoctor}>{loading ? 'Enviando...' : '📊 Enviar feedback'}</button>
      </form>
    </div>
  )
}