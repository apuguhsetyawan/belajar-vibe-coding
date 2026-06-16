import { eq } from 'drizzle-orm';
import { db } from '../db/connection';
import { users } from '../db/schema';

export async function registerUser({ name, email, password }: typeof users.$inferInsert) {
  // 1. Check if email already exists
  const existingUser = await db
    .select()
    .from(users)
    .where(eq(users.email, email))
    .limit(1);

  if (existingUser.length > 0) {
    throw new Error('Email sudah terdaftar');
  }

  // 2. Hash the password using Bun's native password API (bcrypt algorithm, cost 10)
  const hashedPassword = await Bun.password.hash(password, {
    algorithm: 'bcrypt',
    cost: 10,
  });

  // 3. Save the new user to database
  const [result] = await db.insert(users).values({
    name,
    email,
    password: hashedPassword,
  });

  // 4. Retrieve the newly created user to return the data (including created_at default timestamp)
  const [newUser] = await db
    .select()
    .from(users)
    .where(eq(users.id, result.insertId))
    .limit(1);

  if (!newUser) {
    throw new Error('Gagal membuat user baru');
  }

  // 5. Exclude password from the returned object
  const { password: _, ...userWithoutPassword } = newUser;
  return userWithoutPassword;
}
