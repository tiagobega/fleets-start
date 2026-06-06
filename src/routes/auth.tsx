import { authClient } from '#/lib/auth-client'
import { createServerFn } from '@tanstack/react-start'
import { createFileRoute, redirect, useRouter } from '@tanstack/react-router'
import { getRequest } from '@tanstack/react-start/server'
import { Loader2, Radar } from 'lucide-react'
import { useState } from 'react'
import { auth } from '#/lib/auth'

const getSessionServer = createServerFn({ method: 'GET' }).handler(async () => {
  const request = getRequest()
  try {
    return await auth.api.getSession({ headers: request.headers })
  } catch (err) {
    console.error('[getSession] failed:', err)
    return null
  }
})

export const Route = createFileRoute('/auth')({
  component: AuthPage,
  beforeLoad: async () => {
    const session = await getSessionServer()
    console.log(
      'SESSION:', session)
    
    if (session) throw redirect({ to: '/', replace: true })
  },
})

function AuthPage() {
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  async function handleSignIn() {
    setIsLoading(true)
    
    await authClient.signIn.social({
      provider: 'cognito',
    })



    await router.invalidate()
  }

  return (
    <div className="flex h-screen w-screen items-center justify-center overflow-hidden bg-neutral-950">
      <div className="relative flex flex-col items-center justify-center gap-6 rounded-lg border border-purple-300/30 bg-neutral-900/80 p-10 backdrop-blur-sm">
        <div className="flex items-center gap-2">
          <Radar className="size-7 text-purple-400" />
          <span className="text-lg font-semibold text-white">Intelifleets</span>
        </div>

        {isLoading ? (
          <div className="flex flex-col items-center gap-3 py-2">
            <Loader2 className="h-8 w-8 animate-spin text-purple-400" />
            <p className="text-sm text-neutral-400">Autenticando...</p>
          </div>
        ) : (
          <button
            type="button"
            onClick={handleSignIn}
            className="flex h-10 w-full items-center justify-center rounded-md bg-purple-600 px-6 text-sm font-medium text-white transition-colors hover:bg-purple-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500"
          >
            Entrar com Cognito
          </button>
        )}
      </div>
    </div>
  )
}

