import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
export async function middleware(request: NextRequest) {
  let res = NextResponse.next({ request })
  const supabase = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, { cookies: { getAll() { return request.cookies.getAll() }, setAll(s: any) { s.forEach(({name,value}: any)=>request.cookies.set(name,value)); res=NextResponse.next({request}); s.forEach(({name,value,options}: any)=>res.cookies.set(name,value,options)) } } })
  const { data: { user } } = await supabase.auth.getUser()
  if (!user && !['/','/login','/cadastro'].includes(request.nextUrl.pathname)) return NextResponse.redirect(new URL('/login',request.url))
  return res
}
export const config = { matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'] }