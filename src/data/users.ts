import type { User } from '@/types'

/** The signed-in user. SIMULATED: a real backend would return this after login. */
export const currentUser: User = {
  id: 'u-1',
  name: 'Usman Khan',
  email: 'usman@company.com',
  role: 'Admin',
}
