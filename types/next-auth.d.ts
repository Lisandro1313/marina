import 'next-auth';
import 'next-auth/jwt';

interface SessionClaims {
  passwordVersion?: string;
  loginAt?: number;
}

declare module 'next-auth' {
  interface User {
    id: string;
    passwordVersion: string;
  }

  interface Session {
    user: SessionClaims & { id?: string };
  }
}

declare module 'next-auth/jwt' {
  interface JWT extends SessionClaims {
    sub?: string;
  }
}
