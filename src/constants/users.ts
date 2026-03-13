import { User } from '@/types'

export const DUMMY_USERS: User[] = [
  {
    id: 'u-001',
    name: 'Arjun Mehta',
    email: 'arjun@example.com',
    avatar: 'https://api.dicebear.com/8.x/avataaars/svg?seed=arjun',
    role: 'master-admin',
    createdAt: '2023-01-15T08:30:00Z',
  },
  {
    id: 'u-002',
    name: 'Priya Sharma',
    email: 'priya@example.com',
    avatar: 'https://api.dicebear.com/8.x/avataaars/svg?seed=priya',
    role: 'user',
    createdAt: '2023-06-22T14:00:00Z',
  },
  {
    id: 'u-003',
    name: 'Rahul Das',
    email: 'rahul@example.com',
    avatar: 'https://api.dicebear.com/8.x/avataaars/svg?seed=rahul',
    role: 'user',
    createdAt: '2024-02-10T09:15:00Z',
  },
]

// Demo credentials for login page
export const DEMO_CREDENTIALS = {
  email: 'arjun@example.com',
  password: 'demo1234',
}
