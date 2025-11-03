const firebaseErrorMessages: Record<string, string> = {
  // Auth
  'auth/invalid-email': 'El correo electrónico no es válido.',
  'auth/user-disabled': 'Esta cuenta ha sido deshabilitada.',
  'auth/user-not-found': 'No existe una cuenta con este correo.',
  'auth/wrong-password': 'La contraseña es incorrecta.',
  'auth/email-already-in-use': 'Ya existe una cuenta con este correo.',
  'auth/weak-password': 'La contraseña debe tener al menos 6 caracteres.',
  'auth/missing-password': 'Debes ingresar una contraseña.',
  'auth/invalid-credential': 'Credenciales inválidas. Intenta de nuevo.',
  'auth/too-many-requests':
    'Has hecho demasiados intentos. Espera unos minutos antes de intentar nuevamente.',
  'auth/network-request-failed':
    'Error de conexión. Verifica tu conexión a internet.',
  // Otros posibles
  'auth/operation-not-allowed':
    'Este tipo de autenticación no está habilitado en el proyecto.',
};

export function getFirebaseErrorMessage(error: unknown): string {
  if (typeof error === 'object' && error !== null && 'code' in error) {
    const code = (error as { code: string }).code;
    if (firebaseErrorMessages[code]) {
      return firebaseErrorMessages[code];
    }
  }
  return 'Ha ocurrido un error inesperado. Inténtalo de nuevo.';
}