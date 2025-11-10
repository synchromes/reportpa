import 'next-auth';

declare module 'next-auth' {
  interface User {
    id: string;
    nip: string;
    role: string;
    locationId?: number | null;
    locationName?: string | null;
  }

  interface Session {
    user: {
      id: string;
      nip: string;
      name: string;
      email?: string | null;
      role: string;
      locationId?: number | null;
      locationName?: string | null;
    };
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id: string;
    nip: string;
    role: string;
    locationId?: number | null;
    locationName?: string | null;
  }
}
