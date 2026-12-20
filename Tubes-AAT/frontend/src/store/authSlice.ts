import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import Cookies from 'js-cookie';
import { postApiAuthLogin, postApiAuthRegister } from '../../sdk/auth/sdk.gen';
import { AuthUserDao, LoginDto, RegisterDto } from '../../sdk/auth/types.gen';
import { safeApiCall } from '../lib/api';
import { AUTH_TOKEN_KEY, REFRESH_TOKEN_KEY } from '../lib/constants';

export type UserRole = AuthUserDao['role'];

export interface AuthUser extends Omit<AuthUserDao, 'role'> {
  role: UserRole;
}

interface AuthState {
  user: AuthUser | null;
  accessToken: string | null;
  refreshToken: string | null;
  loading: boolean;
  error: string | null;
}

// Try to restore auth state from cookies on app load
const accessTokenFromCookie = Cookies.get(AUTH_TOKEN_KEY);
const refreshTokenFromCookie = Cookies.get(REFRESH_TOKEN_KEY);

const initialState: AuthState = {
  user: null,
  accessToken: accessTokenFromCookie || null,
  refreshToken: refreshTokenFromCookie || null,
  loading: false,
  error: null,
};

export const loginThunk = createAsyncThunk(
  'auth/login',
  async (payload: LoginDto, { rejectWithValue }) => {
    const data = await safeApiCall(postApiAuthLogin({ body: payload }), {
      successMessage: 'Login successful',
      errorMessage: 'Login failed',
    });

    if (!data || !data.data) return rejectWithValue('Login failed');

    const { user, tokens } = data.data;

    // secure: true requires HTTPS - only use in production
    const isProduction = window.location.protocol === 'https:';

    Cookies.set(AUTH_TOKEN_KEY, tokens.accessToken, {
      secure: isProduction,
      sameSite: 'Lax',
    });
    Cookies.set(REFRESH_TOKEN_KEY, tokens.refreshToken, {
      secure: isProduction,
      sameSite: 'Lax',
    });

    return {
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      user: user as AuthUser,
    };
  }
);

export const registerThunk = createAsyncThunk(
  'auth/register',
  async (payload: RegisterDto, { rejectWithValue }) => {
    const data = await safeApiCall(postApiAuthRegister({ body: payload }), {
      successMessage: 'Registration successful! Please login.',
      errorMessage: 'Registration failed',
    });

    if (!data || !data.data) return rejectWithValue('Registration failed');

    return data.data.user;
  }
);

// Thunk to restore user data from token
export const restoreAuthThunk = createAsyncThunk(
  'auth/restoreAuth',
  async (_, { rejectWithValue }) => {
    const token = Cookies.get(AUTH_TOKEN_KEY);

    console.log('[Auth] Attempting to restore auth...', { hasToken: !!token });

    if (!token) {
      console.log('[Auth] No token found, cannot restore');
      return rejectWithValue('No token found');
    }

    try {
      // Fetch current user data using the stored token
      const response = await fetch(
        `${
          import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'
        }/api/users/me`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      console.log('[Auth] Restore response status:', response.status);

      if (!response.ok) {
        // Token is invalid, clear it
        console.log('[Auth] Token invalid, clearing cookies');
        Cookies.remove(AUTH_TOKEN_KEY);
        Cookies.remove(REFRESH_TOKEN_KEY);
        return rejectWithValue('Invalid token');
      }

      const data = await response.json();
      console.log('[Auth] User data restored:', { hasData: !!data.data });

      if (data.success && data.data) {
        return data.data as AuthUser;
      }

      return rejectWithValue('Failed to restore user data');
    } catch (error) {
      console.error('[Auth] Restore failed:', error);
      Cookies.remove(AUTH_TOKEN_KEY);
      Cookies.remove(REFRESH_TOKEN_KEY);
      return rejectWithValue('Failed to restore auth');
    }
  }
);

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout(state) {
      state.user = null;
      state.accessToken = null;
      state.refreshToken = null;
      state.error = null;
      Cookies.remove(AUTH_TOKEN_KEY);
      Cookies.remove(REFRESH_TOKEN_KEY);
    },
    setTokens(
      state,
      action: PayloadAction<{ accessToken: string; refreshToken: string }>
    ) {
      state.accessToken = action.payload.accessToken;
      state.refreshToken = action.payload.refreshToken;
    },
    restoreAuthState(state, action: PayloadAction<AuthUser>) {
      state.user = action.payload;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(loginThunk.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        loginThunk.fulfilled,
        (
          state,
          action: PayloadAction<{
            accessToken: string;
            refreshToken: string;
            user: AuthUser;
          }>
        ) => {
          state.loading = false;
          state.error = null;
          state.accessToken = action.payload.accessToken;
          state.refreshToken = action.payload.refreshToken;
          state.user = action.payload.user;
        }
      )
      .addCase(loginThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = (action.payload as string) || 'Login failed';
      })
      .addCase(registerThunk.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(registerThunk.fulfilled, state => {
        state.loading = false;
        state.error = null;
      })
      .addCase(registerThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = (action.payload as string) || 'Registration failed';
      })
      .addCase(restoreAuthThunk.pending, state => {
        state.loading = true;
      })
      .addCase(restoreAuthThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
      })
      .addCase(restoreAuthThunk.rejected, state => {
        state.loading = false;
        state.user = null;
        state.accessToken = null;
        state.refreshToken = null;
      });
  },
});

export const { logout, setTokens, restoreAuthState } = authSlice.actions;
export default authSlice.reducer;
