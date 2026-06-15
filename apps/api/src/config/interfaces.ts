export interface IAccessTokenPayload {
  sub: string; // user id
  email: string;
  role: string;
  iat?: number;
  exp?: number;
}

export interface IUser {
  id: string;
  email: string;
  username: string;
  firstName: string;
  lastName: string;
  role: 'ADMIN' | 'LIBRARIAN' | 'USER';
  active: boolean;
  emailVerified: boolean;
}

export interface IRequestWithUser extends Request {
  user: IUser;
}
