/*************************************************
 * CineCircle
 * useToast.ts
 * Created by Sarankumar on 14/12/2024
 * Copyright ©
 *************************************************/

import Toast from 'react-native-toast-message';

export function useToast() {
  const showSuccess = (message: string) => {
    Toast.show({type: 'success', text1: message, visibilityTime: 2500});
  };

  const showError = (message: string) => {
    Toast.show({type: 'error', text1: message, visibilityTime: 3000});
  };

  const showInfo = (message: string) => {
    Toast.show({type: 'info', text1: message, visibilityTime: 2500});
  };

  return {showSuccess, showError, showInfo};
}
