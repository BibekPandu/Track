export class UserResponseDto {
  id: string;
  email: string | null;
  phone: string | null;
  name: string;
  role: string;
  permissions: string[];

  static from(user: {
    id: string;
    email: string | null;
    phone: string | null;
    name: string;
    role: { key: string; permissions: string[] };
  }): UserResponseDto {
    return {
      id: user.id,
      email: user.email,
      phone: user.phone,
      name: user.name,
      role: user.role.key,
      permissions: user.role.permissions,
    };
  }
}
