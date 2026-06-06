import { createFileRoute, Outlet, redirect } from '@tanstack/react-router'
import { createServerFn } from '@tanstack/react-start'
import { getRequest } from '@tanstack/react-start/server'

import { AbilityProvider, defineAbilityFor } from '#/lib/ability'
import { auth } from '#/lib/auth'
import { userRoleSchema } from '#/constants/user-roles'
import type { UserRole } from '#/constants/user-roles'
import { Button } from '#/components/ui/button'
import { authClient } from '#/lib/auth-client'

const getSessionServer = createServerFn({ method: 'GET' }).handler(async () => {
  const request = getRequest()
  try {
    return await auth.api.getSession({ headers: request.headers })
  } catch (err) {
    console.error('[getSession] failed:', err)
    return null
  }
})

export const Route = createFileRoute('/_private')({
  component: PrivateLayout,
  beforeLoad: async () => {
    const session = await getSessionServer()

    if (!session) throw redirect({ to: '/auth', replace: true })

    const roleResult = userRoleSchema.safeParse(session.user.role)
    const role: UserRole = roleResult.success ? roleResult.data : 'VIEWER'

    const appUrl = process.env.BETTER_AUTH_URL ?? 'http://localhost:3000'
    const cognitoLogoutUrl =
      `https://${process.env.COGNITO_DOMAIN}/logout` +
      `?client_id=${process.env.COGNITO_CLIENT_ID}` +
      `&logout_uri=${encodeURIComponent(`${appUrl}`)}`

    return { role, cognitoLogoutUrl }
  },
})

function PrivateLayout() {
  const { role, cognitoLogoutUrl } = Route.useRouteContext()
  const ability = defineAbilityFor(role)

  const handleLogout = async () => {
    await authClient.signOut()
    window.location.href = cognitoLogoutUrl
  }

  return (
    <AbilityProvider value={ability}>
      oi
      <Button onClick={handleLogout}>Logout</Button>
    </AbilityProvider>
  )
}