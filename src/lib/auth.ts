import { betterAuth } from 'better-auth'
import { genericOAuth } from 'better-auth/plugins'
import { tanstackStartCookies } from 'better-auth/tanstack-start'
import Database from 'better-sqlite3'

const db = new Database('./auth.db')

function decodeJwtPayload(token: string): Record<string, unknown> {
  const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
  return JSON.parse(Buffer.from(base64, 'base64').toString('utf-8'))
}

type IntelifleetsProfile = {
  user_id: string
  person_id: number | null
  role: 'ADMIN' | 'MANAGER' | 'OPERATOR' | 'VIEWER' | 'DRIVER'
  name: string
  email: string
  active: boolean
}

export const auth = betterAuth({
  database: db,
  plugins: [
    tanstackStartCookies(),
    // genericOAuth({
    //   config: [
    //     {
    //       providerId: 'cognito',
    //       clientId: process.env.COGNITO_CLIENT_ID!,
    //       clientSecret: process.env.COGNITO_CLIENT_SECRET,
    //       authorizationUrl: `https://${process.env.COGNITO_DOMAIN}/oauth2/authorize`,
    //       tokenUrl: `https://${process.env.COGNITO_DOMAIN}/oauth2/token`,
    //       pkce: true,
    //       getUserInfo: async (tokens) => {

    //         console.log('Tokens:', tokens);

    //         if (!tokens.idToken) return null

    //         // Call backend with idToken — it validates and returns the user profile + role
    //         const res = await fetch(`${process.env.FLEETS_API_URL}/auth/login`, {
    //           method: 'POST',
    //           headers: { Authorization: `Bearer ${tokens.idToken}` },
    //         })

    //         if (!res.ok) return null

    //         const profile = (await res.json()) as IntelifleetsProfile

    //         // Use Cognito sub as the stable account ID
    //         const claims = decodeJwtPayload(tokens.idToken)

    //         return {
    //           id: claims.sub as string,
    //           email: profile.email,
    //           name: profile.name,
    //           emailVerified: true,
    //           role: profile.role,
    //         } as any
    //       },
    //       mapProfileToUser: (profile) => ({
    //         role: profile.role ?? 'VIEWER',
    //       } as any),
    //     },
    //   ],
    // }),
  ],

  socialProviders: {
    cognito: {
      clientId: process.env.COGNITO_CLIENT_ID!,
      authorizationEndpoint: `https://${process.env.COGNITO_DOMAIN}/oauth2/authorize`,
      disableDefaultScope: true,
      domain: process.env.COGNITO_DOMAIN!,
      region: process.env.COGNITO_REGION!,
      userPoolId: process.env.COGNITO_USER_POOL_ID!,
      tokenEndpoint: `https://${process.env.COGNITO_DOMAIN}/oauth2/token`,
      
      scopes: ['openid', 'email', 'profile'],
       getUserInfo: async (tokens) => {

            console.log('Tokens:', tokens);

            if (!tokens.idToken) return null

            // Call backend with idToken — it validates and returns the user profile + role
            const res = await fetch(`${process.env.FLEETS_API_URL}/auth/login`, {
              method: 'POST',
              headers: { Authorization: `Bearer ${tokens.idToken}` },
            })

            if (!res.ok) return null

            const profile = (await res.json()) as IntelifleetsProfile

            // Use Cognito sub as the stable account ID
            const claims = decodeJwtPayload(tokens.idToken)

            return {user: {

              id: claims.sub as string,
              email: profile.email,
              name: profile.name,
              emailVerified: true,
              role: profile.role,
            }
            } as any
          },
    }
  },

  user: {
    additionalFields: {
      role: {
        type: 'string',
        required: false,
        defaultValue: 'VIEWER',
      },
    },
  },
})
