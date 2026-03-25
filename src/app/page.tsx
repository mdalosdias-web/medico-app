import Link from 'next/link'
export default function HomePage() {
  return (
    <main className="min-h-screen bg-stone-50 flex flex-col">
      <nav className="px-8 py-5 flex items-center justify-between border-b border-stone-200 bg-white sticky top-0 z-10">
        <span className="text-xl font-semibold text-brand-700">MedPrime</span>
        <div className="flex gap-3"><Link href="/login" className="btn-ghost">Entrar</Link><Link href="/cadastro" className="btn-primary">Começar</Link></div>
      </nav>
      <section className="flex-1 flex flex-col items-center justify-center text-center px-6 py-24 gap-8">
        <h1 className="text-5xl font-semibold text-stone-900 max-w-3xl">Cuidado contínuo,<br/><span className="text-brand-600">do prontuário à receita</span></h1>
        <p className="text-stone-500 text-lg max-w-xl">Prontuário, receitas digitais, chat e acompanhamento.</p>
        <div className="flex gap-3"><Link href="/cadastro?role=medico" className="btn-primary text-base px-7 py-3">Sou médico</Link><Link href="/cadastro?role=paciente" className="btn-secondary text-base px-7 py-3">Sou paciente</Link></div>
      </section>
    </main>
  )
}