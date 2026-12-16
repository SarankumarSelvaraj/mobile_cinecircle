/*************************************************
 * CineCircle
 * authSlice.ts
 * Created by Sarankumar on 14/12/2024
 * Copyright ©
 *************************************************/

import {createSlice, PayloadAction} from '@reduxjs/toolkit';
import {IUser} from '../../entities';

interface AuthState {
  user: IUser | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

const initialState: AuthState = {
  user: null,
  accessToken: null,
  isAuthenticated: false,
  isLoading: false,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials: (
      state,
      action: PayloadAction<{user: IUser; accessToken: string}>,
    ) => {
      state.user = action.payload.user;
      state.accessToken = action.payload.accessToken;
      state.isAuthenticated = true;
    },
    setToken: (state, action: PayloadAction<string | null>) => {
      state.accessToken = action.payload;
      if (!action.payload) {
        state.isAuthenticated = false;
      }
    },
    updateUser: (state, action: PayloadAction<Partial<IUser>>) => {
      if (state.user) {
        state.user = {...state.user, ...action.payload};
      }
    },
    clearAuth: state => {
      state.user = null;
      state.accessToken = null;
      state.isAuthenticated = false;
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
  },
});

export const {setCredentials, setToken, updateUser, clearAuth, setLoading} =
  authSlice.actions;

export default authSlice.reducer;

export const selectCurrentUser = (state: {auth: AuthState}) => state.auth.user;
export const selectAccessToken = (state: {auth: AuthState}) =>
  state.auth.accessToken;
export const selectIsAuthenticated = (state: {auth: AuthState}) =>
  state.auth.isAuthenticated;
