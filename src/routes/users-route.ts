import { Elysia, t } from 'elysia';
import { registerUser } from '../services/users-service';

export const usersRoute = new Elysia().post(
  '/api/users',
  async ({ body, set }) => {
    try {
      const newUser = await registerUser({
        name: body.name,
        email: body.email,
        password: body.password,
      });
      set.status = 201;
      return newUser;
    } catch (error: any) {
      if (error.message === 'Email sudah terdaftar') {
        set.status = 400;
        return { error: 'Email sudah terdaftar' };
      }
      set.status = 500;
      return { error: error.message || 'Terjadi kesalahan pada server' };
    }
  },
  {
    body: t.Object({
      name: t.String(),
      email: t.String(),
      password: t.String(),
    }),
  }
);
