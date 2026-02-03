// Configuración de API - se determina automáticamente según plataforma.
// Puedes sobreescribir mediante las variables de entorno:
// - VITE_API_URL o VITE_API_BASE (valor por defecto para web)
// - VITE_API_URL_IOS o VITE_API_BASE_IOS (valor para iOS nativo)
// - VITE_API_URL_ANDROID o VITE_API_BASE_ANDROID (valor para Android nativo)
// Compatibilidad: REACT_APP_* si existe en .env
// Nota: en un dispositivo Android/emulador el host local suele ser 10.0.2.2
// para el emulator de Android Studio. En iOS simulator puede usarse localhost.

import { Capacitor } from "@capacitor/core";

const DEFAULT_WEB =
  import.meta.env.VITE_API_URL ||
  import.meta.env.VITE_API_BASE ||
  import.meta.env.REACT_APP_API_URL ||
  import.meta.env.REACT_APP_API_BASE ||
  "http://localhost:3000";
const OVERRIDE_IOS =
  import.meta.env.VITE_API_URL_IOS ||
  import.meta.env.VITE_API_BASE_IOS ||
  import.meta.env.REACT_APP_API_URL_IOS ||
  import.meta.env.REACT_APP_API_BASE_IOS;
const OVERRIDE_ANDROID =
  import.meta.env.VITE_API_URL_ANDROID ||
  import.meta.env.VITE_API_BASE_ANDROID ||
  import.meta.env.REACT_APP_API_URL_ANDROID ||
  import.meta.env.REACT_APP_API_BASE_ANDROID;

function resolveApiBase(): string {
  try {
    // Si estamos en ejecución nativa (iOS/Android), usar rutas apropiadas
    if (
      Capacitor &&
      Capacitor.isNativePlatform &&
      Capacitor.isNativePlatform()
    ) {
      const platform = Capacitor.getPlatform();
      if (platform === "android") {
        return OVERRIDE_ANDROID || "http://10.0.2.2:3000";
      }
      if (platform === "ios") {
        return OVERRIDE_IOS || "http://localhost:3000";
      }
    }
  } catch (e) {
    // Ignorar y usar valor por defecto
    console.debug("resolveApiBase: unable to detect Capacitor platform", e);
  }

  // Por defecto, usar URL de entorno o localhost para web
  return DEFAULT_WEB;
}

export const API_BASE = resolveApiBase();

// Si true, ante fallo de red usa mock local para desarrollo sin backend
const MOCK_FLAG =
  import.meta.env.VITE_USE_MOCK_FALLBACK ||
  import.meta.env.REACT_APP_USE_MOCK_FALLBACK ||
  "false";
export const USE_MOCK_FALLBACK = String(MOCK_FLAG).toLowerCase() === "true";
