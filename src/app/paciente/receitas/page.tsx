'use client'
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
export default function PacienteReceitas() {
  const supabase = createClient()
  const [prescriptions, setPrescriptions] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [expanded, setExpanded] = useState<string | null>(null)
  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      const { data } = await supabase.from('prescriptions').select('*, doctor:doctor_id(*)').eq('patient_id', user.id).order('created_at', { ascending: false })
      setPrescriptions((data as any) || [])
      setLoading(false)
    }
    load()
  }, [])
  return (
    <div className="p-8 max-w-3xl mx-auto">
      <h1 className="text-3xl font-semibold text-stone-900 mb-6">Minhas Receitas</h1>
      {loading ? <div className="text-stone-400 text-sm">Carregando...</div> : prescriptions.length === 0 ? (
        <div className="bg-white rounded-2xl border border-stone-200 p-12 text-center text-stone-400"><p className="text-4xl mb-3">💊</p><p>Nenhuma receita ainda</p></div>
      ) : (
        <div className="flex flex-col gap-4">
          {prescriptions.map(presc => (
            <div key={presc.id} className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
              <button onClick={() => setExpanded(expanded === presc.id ? null : presc.id)} className="w-full flex items-center gap-4 p-5 text-left hover:bg-stone-50">
                <span className="text-xl">💊</span>
                <div className="flex-1"><p className="text-sm font-medium">Dr. {presc.doctor?.full_name}</p><p className="text-xs text-stone-500">{presc.medications?.length} medicamento(s)</p></div>
                <span className="text-stone-400">{expanded === presc.id ? '▲' : '▼'}</span>
              </button>
              {expanded === presc.id && (
                <div className="border-t border-stone-100 p-5 bg-stone-50">
                  {presc.medications?.map((med: any, i: number) => (
                    <div key={i} className="bg-white rounded-xl p-4 border border-stone-200 mb-2">
                      <p className="font-medium text-sm">{med.name}</p>
                      <div className="grid grid-cols-3 gap-2 mt-2 text-xs text-stone-500">
                        <span>{med.dosage}</span><span>{med.frequency}</span><span>{med.duration}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}