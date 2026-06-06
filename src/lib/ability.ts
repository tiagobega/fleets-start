import { AbilityBuilder, createMongoAbility } from '@casl/ability'
import type { MongoAbility } from '@casl/ability'
import { AbilityProvider, Can, useAbility } from '@casl/react'
import type { UserRole } from '#/constants/user-roles'

type Actions = 'manage' | 'create' | 'read' | 'update' | 'delete' | 'install' | 'uninstall'

type Subjects = 'Device' | 'Vehicle' | 'Contract' | 'Person' | 'User' | 'Payment' | 'Config' | 'all'

export type AppAbility = MongoAbility<[Actions, Subjects]>

export { AbilityProvider, Can }
export const useAppAbility = () => useAbility<AppAbility>()

export function defineAbilityFor(role: UserRole): AppAbility {
  const { can, build } = new AbilityBuilder<AppAbility>(createMongoAbility)

  switch (role) {
    case 'ADMIN':
      can('manage', 'all')
      break
    case 'OPERATOR':
      can('manage', ['Device', 'Vehicle', 'Person'])
      can('read', 'Contract')
      can('read', 'Payment')
      can('create', 'Payment')
      can('update', 'Payment')
      break
    case 'VIEWER':
      can('read', ['Device', 'Vehicle', 'Contract', 'Person', 'Config', 'Payment'])
      break
    case 'DRIVER':
      can('read', ['Device', 'Vehicle', 'Payment'])
      break
    default:
      break
  }

  return build()
}
