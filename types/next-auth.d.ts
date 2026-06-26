import { DefaultSession } from 'next-auth'

declare module 'next-auth' {
  interface Session {
    user: {
      id: string
      role: 'CUSTOMER' | 'VENDOR' | 'ADMIN'
    } & DefaultSession['user']
  }

  interface User {
    id: string
    role: 'CUSTOMER' | 'VENDOR' | 'ADMIN'
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id: string
    role: 'CUSTOMER' | 'VENDOR' | 'ADMIN'
  }
}
