/*************************************************
 * CineCircle
 * useAppSelector.ts
 * Created by Sarankumar on 14/12/2024
 * Copyright ©
 *************************************************/

import {TypedUseSelectorHook, useDispatch, useSelector} from 'react-redux';
import type {RootState, AppDispatch} from '../redux/store';

export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;
