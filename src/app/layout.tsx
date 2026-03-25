import type { Metadata } from 'next'
import { DM_Sans } from 'next/font/google'
import './globals.css'
const font = DM_Sans({ subsets: ['latin'], variable: '--font-body' })
export const metadata: Metadata = { title: 'MedPrime', description: 'Sistema médico-paciente' }
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (<html lang="pt-BR" className={font.variable}><body className="bg-stone-50 text-stone-900 font-sans antialiased">{children}</body></html>)
}