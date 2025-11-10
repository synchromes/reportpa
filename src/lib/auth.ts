import { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import bcrypt from 'bcryptjs';
import { prisma } from './prisma';

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        nip: { label: 'NIP', type: 'text' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.nip || !credentials?.password) {
          throw new Error('NIP dan password harus diisi');
        }

        const user = await prisma.user.findUnique({
          where: { nip: credentials.nip },
          include: { location: true },
        });

        if (!user) {
          throw new Error('NIP atau password salah');
        }

        if (user.status !== 'active') {
          throw new Error('Akun tidak aktif');
        }

        const isPasswordValid = await bcrypt.compare(credentials.password, user.password);

        if (!isPasswordValid) {
          throw new Error('NIP atau password salah');
        }

        await prisma.user.update({
          where: { id: user.id },
          data: { lastLogin: new Date() },
        });

        return {
          id: user.id.toString(),
          nip: user.nip,
          email: user.email,
          name: user.fullName,
          role: user.role,
          locationId: user.locationId,
          locationName: user.location?.name,
        };
      },
    }),
  ],
  pages: {
    signIn: '/login',
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.nip = user.nip;
        token.role = user.role;
        token.locationId = user.locationId;
        token.locationName = user.locationName;
      }
      return token;
    },
    async session({ session, token }) {
      if (token) {
        session.user.id = token.id as string;
        session.user.nip = token.nip as string;
        session.user.role = token.role as string;
        session.user.locationId = token.locationId as number;
        session.user.locationName = token.locationName as string;
      }
      return session;
    },
  },
  session: {
    strategy: 'jwt',
    maxAge: 24 * 60 * 60, // 24 hours
  },
  secret: process.env.NEXTAUTH_SECRET,
};
