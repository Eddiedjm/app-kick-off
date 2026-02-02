import React, { useState, useEffect, useRef } from "react";
import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonInput,
  IonSelect,
  IonSelectOption,
  IonButton,
  IonButtons,
  IonBackButton,
  IonSpinner,
  IonRefresher,
  IonRefresherContent,
} from "@ionic/react";
import { authService } from "../services/auth.service";
import { RefresherEventDetail } from "@ionic/core";
import { useRefreshData } from "../hooks/useRealtimeData";
import { API_BASE } from "../config";
import { z } from "zod";

// Estilos compartidos para inputs
const inputStyle = {
  "--background": "var(--ion-color-light)",
  "--border-radius": "12px",
  "--padding-start": "16px",
  "--padding-end": "16px",
  "--padding-top": "14px",
  "--padding-bottom": "14px",
  "--highlight-color-focused": "#1877f2",
  fontSize: "16px",
};

const labelStyle = {
  display: "block",
  fontSize: "13px",
  fontWeight: 600,
  color: "var(--ion-color-dark)",
  marginBottom: "8px",
};

const getIonInputValue = (event: any) =>
  (typeof event?.detail?.value === "string" ? event.detail.value : undefined) ??
  (typeof event?.target?.value === "string" ? event.target.value : "");

type Role = {
  id?: number;
  code?: string;
  name?: string;
};

const validateEcuadorianCedula = (value: string): boolean => {
  if (!/^\d{10}$/.test(value)) return false;
  const province = Number.parseInt(value.slice(0, 2), 10);
  if (province < 1 || province > 24) return false;
  const thirdDigit = Number.parseInt(value[2], 10);
  if (thirdDigit >= 6) return false;

  const digits = value.split("").map((d) => Number.parseInt(d, 10));
  const coefficients = [2, 1, 2, 1, 2, 1, 2, 1, 2];
  let sum = 0;

  for (let i = 0; i < coefficients.length; i += 1) {
    let product = digits[i] * coefficients[i];
    if (product >= 10) product -= 9;
    sum += product;
  }

  const checkDigit = (10 - (sum % 10)) % 10;
  return checkDigit === digits[9];
};

const dniSchema = z
  .string()
  .refine((value) => value === value.trim(), {
    message: "La cédula no debe tener espacios al inicio o al final",
  })
  .refine((value) => /^\d+$/.test(value), {
    message: "La cédula debe contener solo números sin espacios",
  })
  .refine(validateEcuadorianCedula, {
    message: "Cédula inválida",
  });

const nameSchema = z
  .string()
  .refine((value) => value === value.trim(), {
    message: "El nombre no debe tener espacios al inicio o al final",
  })
  .refine((value) => value.trim().length > 0, {
    message: "El nombre es obligatorio",
  })
  .refine((value) => value.trim().length >= 3, {
    message: "El nombre debe tener al menos 3 letras",
  })
  .refine((value) => value.trim().split(/\s+/).length >= 1, {
    message: "Debe ingresar al menos un nombre",
  });

const lastNameSchema = z
  .string()
  .refine((value) => value === value.trim(), {
    message: "Los apellidos no deben tener espacios al inicio o al final",
  })
  .refine((value) => value.trim().length > 0, {
    message: "Los apellidos son obligatorios",
  })
  .refine((value) => value.trim().split(/\s+/).length >= 2, {
    message: "Debe ingresar dos apellidos",
  });

const allowedEmailDomains = [
  "banco.com.ec",
  "gmail.com",
  "hotmail.com",
  "outlook.com",
  "yahoo.com",
];

const emailSchema = z
  .string()
  .refine((value) => value === value.trim(), {
    message: "El correo no debe tener espacios al inicio o al final",
  })
  .refine((value) => !/\s/.test(value), {
    message: "El correo no debe contener espacios",
  })
  .email({ message: "Correo inválido" })
  .refine((value) => {
    const domain = value.split("@").pop()?.toLowerCase();
    return !!domain && allowedEmailDomains.includes(domain);
  }, {
    message:
      "Correo no valido",
  });

const usernameSchema = z
  .string()
  .refine((value) => value === value.trim(), {
    message: "El usuario no debe tener espacios al inicio o al final",
  })
  .refine((value) => value.trim().length > 0, {
    message: "El usuario es obligatorio",
  });

const roleSchema = z.string().min(1, { message: "Selecciona un rol" });

const passwordSchema = z
  .string()
  .refine((value) => value.length >= 6, {
    message: "La contraseña debe tener al menos 6 caracteres",
  })
  .refine((value) => !/\s/.test(value), {
    message: "La contraseña no debe contener espacios",
  })
  .refine((value) => /[A-Z]/.test(value), {
    message: "La contraseña debe incluir una letra mayúscula",
  })
  .refine((value) => /[a-z]/.test(value), {
    message: "La contraseña debe incluir una letra minúscula",
  })
  .refine((value) => /[@#$*]/.test(value), {
    message: "La contraseña debe incluir un signo @, #, $ o *",
  });

const normalizeMobile = (value: string) => value.trim().replace(/[\s-]/g, "");

const mobileSchema = z.preprocess(
  (value) => (typeof value === "string" ? normalizeMobile(value) : value),
  z
    .string()
    .min(1, { message: "El teléfono es obligatorio" })
    .refine((value) => /^09\d{8}$/.test(value), {
      message: "El teléfono debe iniciar con 09 y tener 10 dígitos",
    })
    .refine((value) => /^\d+$/.test(value), {
      message: "El teléfono debe contener solo números",
    }),
);

const Register: React.FC = () => {
  const { refreshProfile } = useRefreshData();
  const dniRef = useRef<HTMLIonInputElement>(null);
  const firstNameRef = useRef<HTMLIonInputElement>(null);
  const lastNameRef = useRef<HTMLIonInputElement>(null);
  const emailRef = useRef<HTMLIonInputElement>(null);
  const usernameRef = useRef<HTMLIonInputElement>(null);
  const mobileRef = useRef<HTMLIonInputElement>(null);
  const passwordRef = useRef<HTMLIonInputElement>(null);
  const confirmPasswordRef = useRef<HTMLIonInputElement>(null);
  const [roles, setRoles] = useState<Role[]>([]);
  const [rolesLoading, setRolesLoading] = useState(true);

    // Obtener roles del backend
  useEffect(() => {
    const loadRoles = async () => {
      try {
        const response = await fetch(`${API_BASE}/api/role`, {
          credentials: "include",
        });
        if (response.ok) {
          const data: Role[] = await response.json();
          setRoles(data);
          if (data.length > 0) {
            const first = data[0];
            setRole(first.code ?? String(first.id ?? ""));
          }
        }
      } catch (err) {
        console.error("Error al cargar roles:", err);
        // En caso de error, usar roles por defecto
        setRoles([
          { id: 1, code: "cliente", name: "Cliente" },
          { id: 2, code: "operador", name: "Operador" },
          { id: 3, code: "cajero", name: "Cajero" },
        ]);
        setRole("cliente");
      } finally {
        setRolesLoading(false);
      }
    };

    loadRoles();
  }, []);

    // Pull-to-refresh para refrescar datos globales (por ejemplo, perfil)
  const handleRefresh = async (event: CustomEvent<RefresherEventDetail>) => {
    await refreshProfile();
    event.detail.complete();
  };
  const [dni, setDni] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [role, setRole] = useState("cliente");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [mobile, setMobile] = useState("");
  const [fieldErrors, setFieldErrors] = useState<{
    dni?: string;
    firstName?: string;
    lastName?: string;
    email?: string;
    username?: string;
    role?: string;
    mobile?: string;
    password?: string;
    confirmPassword?: string;
  }>({});
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const setFieldError = (
    field:
      | "dni"
      | "firstName"
      | "lastName"
      | "email"
      | "username"
      | "role"
      | "mobile"
      | "password"
      | "confirmPassword",
    message?: string,
  ) => {
    setFieldErrors((prev) => ({ ...prev, [field]: message }));
  };

  const renderFieldError = (message?: string) => {
    if (!message) return null;
    return (
      <div
        className="error-message"
        role="alert"
        aria-live="polite"
        style={{
          marginTop: "8px",
          padding: "8px 12px",
          borderRadius: "10px",
          display: "flex",
          alignItems: "flex-start",
          gap: "8px",
        }}
      >
        <span aria-hidden="true">⚠️</span>
        <span>Corrige: {message}</span>
      </div>
    );
  };

  const validateDniField = () => {
    const result = dniSchema.safeParse(dni);
    setFieldError("dni", result.success ? undefined : result.error.issues[0]?.message);
    return result.success;
  };

  const validateFirstNameField = () => {
    const result = nameSchema.safeParse(firstName);
    setFieldError("firstName", result.success ? undefined : result.error.issues[0]?.message);
    return result.success;
  };

  const validateLastNameField = () => {
    const result = lastNameSchema.safeParse(lastName);
    setFieldError("lastName", result.success ? undefined : result.error.issues[0]?.message);
    return result.success;
  };

  const validateEmailField = (value: string) => {
    const result = emailSchema.safeParse(value);
    setFieldError("email", result.success ? undefined : result.error.issues[0]?.message);
    return result.success;
  };

  const validateUsernameField = (value: string) => {
    const result = usernameSchema.safeParse(value);
    setFieldError("username", result.success ? undefined : result.error.issues[0]?.message);
    return result.success;
  };

  const validateRoleField = (value: string) => {
    const result = roleSchema.safeParse(value);
    setFieldError("role", result.success ? undefined : result.error.issues[0]?.message);
    return result.success;
  };

  const validateMobileField = (value: string) => {
    const result = mobileSchema.safeParse(value);
    setFieldError("mobile", result.success ? undefined : result.error.issues[0]?.message);
    return result.success;
  };

  const validatePasswordField = (value: string) => {
    const result = passwordSchema.safeParse(value);
    setFieldError("password", result.success ? undefined : result.error.issues[0]?.message);
    return result.success;
  };

  const validateConfirmPasswordField = (value: string) => {
    if (!value.trim()) {
      setFieldError("confirmPassword", "Confirma tu contraseña");
      return false;
    }
    if (value !== password) {
      setFieldError("confirmPassword", "Las contraseñas no coinciden");
      return false;
    }
    setFieldError("confirmPassword", undefined);
    return true;
  };

  const focusFirstInvalidField = (fields: Array<{ key: string; valid: boolean }>) => {
    const firstInvalid = fields.find((field) => !field.valid)?.key;
    const refMap: Record<string, React.RefObject<HTMLIonInputElement>> = {
      dni: dniRef,
      firstName: firstNameRef,
      lastName: lastNameRef,
      email: emailRef,
      username: usernameRef,
      mobile: mobileRef,
      password: passwordRef,
      confirmPassword: confirmPasswordRef,
    };

    if (firstInvalid && refMap[firstInvalid]?.current?.setFocus) {
      setTimeout(() => refMap[firstInvalid]?.current?.setFocus?.(), 0);
    }
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setError(null);
    setSuccess(null);

    const isDniValid = validateDniField();
    const isFirstNameValid = validateFirstNameField();
    const isLastNameValid = validateLastNameField();
    const isEmailValid = validateEmailField(email);
    const isUsernameValid = validateUsernameField(username);
    const isRoleValid = validateRoleField(role);
    const isMobileValid = validateMobileField(mobile);
    const isPasswordValid = validatePasswordField(password);
    const isConfirmPasswordValid = validateConfirmPasswordField(confirmPassword);

    if (!isDniValid || !isFirstNameValid || !isLastNameValid || !isEmailValid || !isUsernameValid || !isRoleValid || !isMobileValid || !isPasswordValid || !isConfirmPasswordValid) {
      setError("Corrige los campos indicados y vuelve a intentar.");
      focusFirstInvalidField([
        { key: "dni", valid: isDniValid },
        { key: "firstName", valid: isFirstNameValid },
        { key: "lastName", valid: isLastNameValid },
        { key: "email", valid: isEmailValid },
        { key: "username", valid: isUsernameValid },
        { key: "role", valid: isRoleValid },
        { key: "mobile", valid: isMobileValid },
        { key: "password", valid: isPasswordValid },
        { key: "confirmPassword", valid: isConfirmPasswordValid },
      ]);
      return;
    }

    // Validaciones
    if (!dni || !firstName || !lastName || !email || !username || !password || !role) {
      setError("Completa todos los campos obligatorios para continuar.");
      return;
    }

    setIsLoading(true);

    try {
      const selectedRole = roles.find(
        (r) => r.code === role || String(r.id ?? "") === role,
      );

      await authService.signup({
        dni,
        firstName,
        lastName,
        email,
        username,
        role: selectedRole?.code ?? role,
        roleId: selectedRole?.id,
        password,
        mobile,
      });

      setSuccess("Registro exitoso. Redirigiendo...");
      setTimeout(() => {
        window.location.href = "/login";
      }, 2000);
    } catch (err: any) {
      setError(err?.message || "Error en el registro");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonButtons slot="start">
            <IonBackButton defaultHref="/login" />
          </IonButtons>
          <IonTitle>Registrarse</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent fullscreen>
        <IonRefresher slot="fixed" onIonRefresh={handleRefresh}>
          <IonRefresherContent
            pullingText="Desliza para refrescar"
            refreshingSpinner="circles"
          />
        </IonRefresher>
        <div
          style={{
            maxWidth: "400px",
            margin: "0 auto",
            padding: "20px",
            paddingTop: "20px",
            paddingBottom: "max(40px, env(safe-area-inset-bottom))",
          }}
        >
          <form onSubmit={handleSubmit}>
            {/* DNI */}
            <div style={{ marginBottom: "16px" }}>
              <label style={labelStyle}>
                DNI <span style={{ color: "#1877f2" }}>*</span>
              </label>
              <IonInput
                ref={dniRef}
                value={dni}
                onIonInput={(e: any) => {
                  const value = getIonInputValue(e);
                  setDni(value);
                }}
                onIonBlur={validateDniField}
                type="text"
                required
                placeholder="Ingresa tu DNI"
                fill="solid"
                style={inputStyle}
              />
              {renderFieldError(fieldErrors.dni)}
            </div>

            {/* Nombre y Apellido en fila */}
            <div style={{ display: "flex", gap: "12px", marginBottom: "16px" }}>
              <div style={{ flex: 1 }}>
                <label style={labelStyle}>
                  Nombre <span style={{ color: "#1877f2" }}>*</span>
                </label>
                <IonInput
                  ref={firstNameRef}
                  value={firstName}
                  onIonInput={(e: any) => {
                    const value = getIonInputValue(e);
                    setFirstName(value);
                  }}
                  onIonBlur={validateFirstNameField}
                  type="text"
                  required
                  placeholder="Tu nombre"
                  autocomplete="given-name"
                  fill="solid"
                  style={inputStyle}
                />
                {renderFieldError(fieldErrors.firstName)}
              </div>
              <div style={{ flex: 1 }}>
                <label style={labelStyle}>
                  Apellido <span style={{ color: "#1877f2" }}>*</span>
                </label>
                <IonInput
                  ref={lastNameRef}
                  value={lastName}
                  onIonInput={(e: any) => {
                    const value = getIonInputValue(e);
                    setLastName(value);
                  }}
                  onIonBlur={validateLastNameField}
                  type="text"
                  required
                  placeholder="Tu apellido"
                  autocomplete="family-name"
                  fill="solid"
                  style={inputStyle}
                />
                {renderFieldError(fieldErrors.lastName)}
              </div>
            </div>

            {/* Email */}
            <div style={{ marginBottom: "16px" }}>
              <label style={labelStyle}>
                Email <span style={{ color: "#1877f2" }}>*</span>
              </label>
              <IonInput
                ref={emailRef}
                value={email}
                onIonInput={(e: any) => {
                  const value = getIonInputValue(e);
                  setEmail(value);
                  validateEmailField(value);
                }}
                onIonBlur={() => validateEmailField(email)}
                type="email"
                required
                placeholder="correo@ejemplo.com"
                autocomplete="email"
                fill="solid"
                style={inputStyle}
              />
              {renderFieldError(fieldErrors.email)}
            </div>

            {/* Usuario */}
            <div style={{ marginBottom: "16px" }}>
              <label style={labelStyle}>
                Usuario <span style={{ color: "#1877f2" }}>*</span>
              </label>
              <IonInput
                ref={usernameRef}
                value={username}
                onIonInput={(e: any) => {
                  const value = getIonInputValue(e);
                  setUsername(value);
                  validateUsernameField(value);
                }}
                onIonBlur={() => validateUsernameField(username)}
                type="text"
                required
                placeholder="Elige un usuario"
                autocomplete="username"
                fill="solid"
                style={inputStyle}
              />
              {renderFieldError(fieldErrors.username)}
            </div>

            {/* Rol */}
            <div style={{ marginBottom: "16px" }}>
              <label style={labelStyle}>
                Rol <span style={{ color: "#1877f2" }}>*</span>
              </label>
              {rolesLoading ? (
                <div style={{ textAlign: "center", padding: "10px" }}>
                  <IonSpinner name="crescent" />
                </div>
              ) : (
                <IonSelect
                  value={role}
                  onIonChange={(e) => {
                    setRole(e.detail.value);
                    validateRoleField(e.detail.value);
                  }}
                  onIonBlur={() => validateRoleField(role)}
                  interface="popover"
                  placeholder="Selecciona un rol"
                  fill="solid"
                  style={inputStyle}
                >
                  {roles.map((r) => (
                    <IonSelectOption
                      key={r.id ?? r.code}
                      value={r.code ?? String(r.id ?? "")}
                    >
                      {r.name ?? r.code ?? r.id}
                    </IonSelectOption>
                  ))}
                </IonSelect>
              )}
              {renderFieldError(fieldErrors.role)}
            </div>

            {/* Teléfono */}
            <div style={{ marginBottom: "16px" }}>
              <label style={labelStyle}>
                Teléfono <span style={{ color: "#1877f2" }}>*</span>
              </label>
              <IonInput
                ref={mobileRef}
                value={mobile}
                onIonInput={(e: any) => {
                  const value = getIonInputValue(e);
                  const normalized = normalizeMobile(value);
                  setMobile(normalized);
                  validateMobileField(normalized);
                }}
                onIonBlur={() => validateMobileField(mobile)}
                type="tel"
                required
                placeholder="0999999999"
                autocomplete="tel"
                fill="solid"
                style={inputStyle}
              />
              {renderFieldError(fieldErrors.mobile)}
            </div>

            {/* Contraseña */}
            <div style={{ marginBottom: "16px" }}>
              <label style={labelStyle}>
                Contraseña <span style={{ color: "#1877f2" }}>*</span>
              </label>
              <IonInput
                ref={passwordRef}
                value={password}
                onIonInput={(e: any) => {
                  const value = getIonInputValue(e);
                  setPassword(value);
                  validatePasswordField(value);
                }}
                onIonBlur={() => validatePasswordField(password)}
                type="password"
                required
                placeholder="Mínimo 6 caracteres"
                autocomplete="new-password"
                fill="solid"
                style={inputStyle}
              />
              {renderFieldError(fieldErrors.password)}
            </div>

            {/* Confirmar Contraseña */}
            <div style={{ marginBottom: "24px" }}>
              <label style={labelStyle}>
                Confirmar Contraseña <span style={{ color: "#1877f2" }}>*</span>
              </label>
              <IonInput
                ref={confirmPasswordRef}
                value={confirmPassword}
                onIonInput={(e: any) => {
                  const value = getIonInputValue(e);
                  setConfirmPassword(value);
                  validateConfirmPasswordField(value);
                }}
                onIonBlur={() => validateConfirmPasswordField(confirmPassword)}
                type="password"
                required
                placeholder="Repite la contraseña"
                autocomplete="new-password"
                fill="solid"
                style={inputStyle}
              />
              {renderFieldError(fieldErrors.confirmPassword)}
            </div>

            {error && (
              <div
                className="error-message"
                role="alert"
                aria-live="polite"
                style={{ marginBottom: "16px", padding: "12px 16px", borderRadius: "12px" }}
              >
                <span style={{ display: "flex", alignItems: "flex-start", gap: "8px" }}>
                  <span aria-hidden="true">⚠️</span>
                  <span>{error}</span>
                </span>
              </div>
            )}
            {success && (
              <div
                className="success-message"
                style={{ marginBottom: "16px", padding: "12px 16px", borderRadius: "12px" }}
              >
                {success}
              </div>
            )}

            <IonButton
              type="submit"
              expand="block"
              disabled={isLoading}
              style={{
                height: "52px",
                fontSize: "17px",
                fontWeight: 600,
                marginBottom: "12px",
                "--border-radius": "12px",
                "--background": "#1877f2",
              }}
            >
              {isLoading ? <IonSpinner name="crescent" /> : "Crear Cuenta"}
            </IonButton>

            <IonButton
              expand="block"
              fill="clear"
              routerLink="/login"
              disabled={isLoading}
              style={{
                fontSize: "14px",
                "--color": "#1877f2",
              }}
            >
              ¿Ya tienes cuenta? Inicia sesión
            </IonButton>
          </form>
        </div>
      </IonContent>
    </IonPage>
  );
};

export default Register;
