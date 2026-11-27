export type User = {
  id: string;
  email: string;
};

export type AuthCredentials = {
  email: string;
  password: string;
};

export type LoginResponse = {
  expires_in: number;
  user: User;
};

