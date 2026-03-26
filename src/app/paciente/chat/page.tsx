'use client'
import { useState, useEffect, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'
export default function PacienteChat() {
  const supabase = createClient()
  const [currentUser, setCurrentUser] = useState<any>(null)
  const [conversations, setConversations] = useState<any[]>([])
  const [activeConv, setActiveConv] = useState<string | null>(null)
  const [messages, setMessages] = useState<any[]>([])
  const [newMessage, setNewMessage] = useState('')
  const bottomRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single()
      setCurrentUser(profile)
      const { data: convs } = await supabase.from('conversations').select('*, doctor:doctor_id(*)').eq('patient_id', user.id).order('last_message_at', { ascending: false })
      setConversations((convs as any) || [])
    }
    load()
  }, [])
  useEffect(() => {
    if (!activeConv) return
    supabase.from('messages').select('*, sender:sender_id(*)').eq('conversation_id', activeConv).order('created_at', { ascending: true }).then(({ data }) => {
      setMessages((data as any) || [])
      setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 100)
    })
  }, [activeConv])
  const sendMessage = async () => {
    if (!newMessage.trim() || !activeConv || !currentUser) return
    await supabase.from('messages').insert({ conversation_id: activeConv, sender_id: currentUser.id, content: newMessage.trim() })
    await supabase.from('conversations').update({ last_message_at: new Date().toISOString() }).eq('id', activeConv)
    setNewMessage('')
  }
  return (
    <div className="flex h-full">
      <div className="w-72 border-r border-stone-200 flex flex-col bg-white">
        <div className="p-4 border-b border-stone-100"><h2 className="font-medium">Conversas</h2></div>
        <div className="flex-1 overflow-y-auto">
          {conversations.map(conv => (
            <button key={conv.id} onClick={() => setActiveConv(conv.id)} className={`w-full flex items-center gap-3 px-4 py-3.5 text-left hover:bg-stone-50 border-b border-stone-100 ${activeConv === conv.id ? 'bg-stone-50' : ''}`}>
              <div className="w-9 h-9 rounded-full bg-stone-100 flex items-center justify-center text-sm font-semibold shrink-0">{conv.doctor?.full_name?.charAt(0)}</div>
              <div className="flex-1 min-w-0"><p className="text-sm font-medium truncate">Dr. {conv.doctor?.full_name}</p></div>
            </button>
          ))}
        </div>
      </div>
      <div className="flex-1 flex flex-col">
        {activeConv ? (
          <>
            <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-3 bg-stone-50">
              {messages.map(msg => {
                const isMe = msg.sender_id === currentUser?.id
                return (
                  <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-xs px-4 py-2.5 rounded-2xl text-sm ${isMe ? 'bg-green-600 text-white' : 'bg-white border border-stone-200'}`}>{msg.content}</div>
                  </div>
                )
              })}
              <div ref={bottomRef} />
            </div>
            <div className="p-4 bg-white border-t border-stone-200 flex gap-3">
              <input className="flex-1 bg-stone-50 border border-stone-200 rounded-xl px-4 py-2.5 text-sm outline-none" value={newMessage} onChange={e => setNewMessage(e.target.value)} onKeyDown={e => e.key === 'Enter' && sendMessage()} placeholder="Digite..." />
              <button onClick={sendMessage} className="bg-green-600 text-white px-4 py-2.5 rounded-xl text-sm">Enviar</button>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-stone-400"><div className="text-center"><p className="text-4xl mb-3">💬</p><p className="text-sm">Selecione uma conversa</p></div></div>
        )}
      </div>
    </div>
  )
}