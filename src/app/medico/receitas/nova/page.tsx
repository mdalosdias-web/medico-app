'use client'
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
export default function NovaReceita() {
  const router = useRouter(); const supabase = createClient()
  const [patients, setPatients] = useState<any[]>([])
  const [selectedPatient, setSelectedPatient] = useState('')
  const [medications, setMedications] = useState([{ name: '', dosage: '', frequency: '', duration: '', instructions: '' }])
  const [instructions, setInstructions] = useState('')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      const { data: dp } = await supabase.from('doctor_patients').select('patient_id').eq('doctor_id', user.id)
      if (dp?.length) {
        const { data: pts } = await supabase.from('profiles').select('*').in('id', dp.map((d: any) => d.patient_id))
        setPatients(pts || [])
      }
    }
    load()
  }, [])
  const addMed = () => setMedications(m => [...m, { name: '', dosage: '', frequency: '', duration: '', instructions: '' }])
  const updateMed = (i: number, field: string, val: string) => setMedications(m => m.map((med, idx) => idx === i ? { ...med, [field]: val } : med))
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault(); setLoading(true)
    const { data: { user } } = await supabase.auth.getUser()
    await supabase.from('prescriptions').insert({ doctor_id: user!.id, patient_id: selectedPatient, medications, instructions })
    setSuccess(true); setTimeout(() => router.push('/medico/dashboard'), 1500)
    setLoading(false)
  }
  if (success) return <div className="p-8 flex items-center justify-center min-h-[60vh]"><div className="text-center"><div className="text-5xl mb-4">✅</div><h2 className="text-2xl font-semibold">Receita salva!</h2></div></div>
  return (
    <div className="p-8 max-w-3xl mx-auto">
      <button onClick={() => router.back()} className="text-stone-500 hover:text-stone-800 text-sm mb-6 flex items-center gap-1">← Voltar</button>
      <h1 className="text-3xl font-semibold text-stone-900 mb-6">Nova Receita</h1>
      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        <div className="bg-white rounded-2xl border border-stone-200 p-6">
          <h2 className="font-medium mb-4">Paciente</h2>
          <select className="w-full bg-stone-50 border border-stone-200 rounded-xl px-4 py-3 text-sm outline-none" value={selectedPatient} onChange={e => setSelectedPatient(e.target.value)} required>
            <option value="">Selecione...</option>
            {patients.map(p => <option key={p.id} value={p.id}>{p.full_name}</option>)}
          </select>
        </div>
        <div className="bg-white rounded-2xl border border-stone-200 p-6">
          <div className="flex items-center justify-between mb-4"><h2 className="font-medium">Medicamentos</h2><button type="button" onClick={addMed} className="text-sm text-green-600 border border-green-200 px-3 py-1 rounded-lg">+ Adicionar</button></div>
          {medications.map((med, i) => (
            <div key={i} className="p-4 bg-stone-50 rounded-xl mb-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2"><input className="w-full bg-white border border-stone-200 rounded-xl px-3 py-2 text-sm" placeholder="Nome do medicamento" value={med.name} onChange={e => updateMed(i, 'name', e.target.value)} required /></div>
                <input className="bg-white border border-stone-200 rounded-xl px-3 py-2 text-sm" placeholder="Dosagem" value={med.dosage} onChange={e => updateMed(i, 'dosage', e.target.value)} />
                <input className="bg-white border border-stone-200 rounded-xl px-3 py-2 text-sm" placeholder="Frequência" value={med.frequency} onChange={e => updateMed(i, 'frequency', e.target.value)} />
                <input className="bg-white border border-stone-200 rounded-xl px-3 py-2 text-sm" placeholder="Duração" value={med.duration} onChange={e => updateMed(i, 'duration', e.target.value)} />
                <input className="bg-white border border-stone-200 rounded-xl px-3 py-2 text-sm" placeholder="Instruções" value={med.instructions} onChange={e => updateMed(i, 'instructions', e.target.value)} />
              </div>
            </div>
          ))}
        </div>
        <div className="bg-white rounded-2xl border border-stone-200 p-6">
          <label className="block text-xs font-medium text-stone-500 mb-1.5 uppercase tracking-wide">Orientações gerais</label>
          <textarea className="w-full bg-stone-50 border border-stone-200 rounded-xl px-4 py-3 text-sm outline-none resize-none min-h-[80px]" value={instructions} onChange={e => setInstructions(e.target.value)} />
        </div>
        <button type="submit" className="bg-green-600 hover:bg-green-700 text-white font-medium px-5 py-3 rounded-xl text-sm" disabled={loading}>{loading ? 'Salvando...' : '💾 Salvar receita'}</button>
      </form>
    </div>
  )
}