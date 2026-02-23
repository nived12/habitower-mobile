import client from './client';
import { AuthResponse, AuthResponseSchema } from '@/types/domain';

/**
 * Login - Create a new session
 * @param email User email
 * @param password User password
 * @returns AuthResponse with token, refresh_token, and user
 */
export const login = async (
  email: string,
  password: string
): Promise<AuthResponse> => {
  const payload = {
    user: {
      email,
      password,
    },
  };

  console.log('Login Request Payload:', payload);

  const response = await client.post('/api/v1/sessions', payload);

  // Log full response for debugging
  console.log('Login Response:', {
    status: response.status,
    headers: response.headers,
    data: response.data,
  });

  // Extract access token from Authorization header
  // Rails sends token in header as "Bearer <token>"
  const authHeader = response.headers['authorization'] || response.headers['Authorization'];
  if (!authHeader) {
    console.error('Authorization header not found in response');
    throw new Error('Authentication failed: Authorization header not found');
  }

  // Extract token from "Bearer <token>" format
  const bearerMatch = authHeader.match(/Bearer\s+(.+)/i);
  if (!bearerMatch) {
    console.error('Token not found in Authorization header');
    throw new Error('Authentication failed: Token not found in Authorization header');
  }

  const accessToken = bearerMatch[1];
  console.log('Access token extracted from Authorization header');

  // Extract refresh token from response body
  const refreshToken = response.data?.refresh_token;
  if (!refreshToken) {
    console.error('Refresh token not found in response data');
    throw new Error('Authentication failed: Refresh token not found in response');
  }

  // Construct user object from flat response data
  // Response structure: { id, email, refresh_token, refresh_token_expires_at, created_at, ... }
  // User schema expects: { id, email, username, avatar_url? }
  const userData = response.data;
  
  if (!userData?.id || !userData?.email) {
    console.error('Required user fields (id, email) not found in response');
    throw new Error('Authentication failed: User data incomplete');
  }

  // Construct user object, mapping available fields
  // If username is not in response, use email prefix as fallback
  const user = {
    id: userData.id,
    email: userData.email,
    username: userData.username || userData.email.split('@')[0], // Fallback to email prefix if username missing
    avatar_url: userData.avatar_url, // Optional field
  };

  // Construct AuthResponse object
  const authResponse: AuthResponse = {
    token: accessToken,
    refresh_token: refreshToken,
    user,
  };

  // Validate with Zod schema
  return AuthResponseSchema.parse(authResponse);
};

/**
 * Logout - Destroy current session
 * Requires authentication (token in header)
 */
export const logout = async (): Promise<void> => {
  await client.delete('/api/v1/sessions');
};
