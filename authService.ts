import { User } from '../types';

/**
 * Simulates a login API call.
 * @param username The username to authenticate.
 * @param password The password to authenticate.
 * @param users The current array of user objects to check against.
 * @returns The user object if authentication is successful, otherwise null.
 */
export const login = (username: string, password: string, users: User[]): User | null => {
  const user = users.find(
    (u) => u.username.toLowerCase() === username.toLowerCase() && u.password === password
  );

  if (user) {
    // In a real app, you wouldn't send the password back.
    const { password, ...userWithoutPassword } = user;
    return userWithoutPassword as User;
  }

  return null;
};
