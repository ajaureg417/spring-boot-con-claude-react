export const APP_NAME = 'Mi App'

// Vacío = mismo origen (en desarrollo, el proxy de Vite reenvía /api al backend).
export const API_URL: string = import.meta.env.VITE_API_URL ?? ''
