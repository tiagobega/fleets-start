import { z } from 'zod'

export const userRoleSchema = z.enum(['ADMIN', 'MANAGER', 'OPERATOR', 'VIEWER', 'DRIVER'])
export type UserRole = z.infer<typeof userRoleSchema>

export const USER_ROLE_LABELS: Record<UserRole, string> = {
  ADMIN: 'Administrador',
  MANAGER: 'Gerente',
  OPERATOR: 'Operador',
  VIEWER: 'Visualizador',
  DRIVER: 'Motorista',
}
