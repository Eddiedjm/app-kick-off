import React from "react";
import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonButton,
  IonIcon,
} from "@ionic/react";
import { football } from "ionicons/icons";

const Welcome: React.FC = () => {
  return (
    <IonPage>
      <IonHeader style={{ display: "none" }} />
      <IonContent
        fullscreen
        style={{
          "--background": "transparent",
          backgroundImage: `linear-gradient(rgba(10, 20, 30, 0.55), rgba(10, 20, 30, 0.75)), url("data:image/jpeg;base64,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")`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
          padding: 0,
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            minHeight: "100%",
            paddingTop: "max(env(safe-area-inset-top), 8px)",
            paddingBottom: "max(env(safe-area-inset-bottom), 20px)",
            paddingLeft: "20px",
            paddingRight: "20px",
            maxWidth: "460px",
            margin: "0 auto",
            color: "#ffffff",
          }}
        >
          <div style={{ marginTop: "10px" }}>
            <h1
              style={{
                fontSize: "30px",
                fontWeight: 700,
                marginBottom: "10px",
              }}
            >
              Bienvenido
            </h1>
            <p style={{ fontSize: "16px", opacity: 0.95 }}>
              Agenda tu cancha de manera rápida y segura.
            </p>
          </div>

          <div
            style={{
              background: "rgba(0, 0, 0, 0.35)",
              borderRadius: "16px",
              padding: "16px",
              marginTop: "18px",
              marginBottom: "18px",
              boxShadow: "0 8px 24px rgba(0,0,0,0.2)",
            }}
          >
            <p style={{ margin: 0, fontSize: "15px", fontWeight: 600 }}>
              HORARIOS DE ATENCION
            </p>
            <p style={{ margin: "6px 0 0 0", fontSize: "14px", opacity: 0.9 }}>
              MIERCOLES A DOMINGO
              <br />
              DESDE LAS 14:00 HASTA 22:00
            </p>
            <p style={{ margin: "10px 0 0 0", fontSize: "14px", opacity: 0.9 }}>
              VIERNES Y SABADO
              <br />
              DESDE LAS 11:00 HASTA 00:00
            </p>
          </div>

          <div
            style={{
              background: "rgba(0, 0, 0, 0.45)",
              borderRadius: "18px",
              padding: "20px",
              marginTop: "4px",
              marginBottom: "18px",
              boxShadow: "0 10px 26px rgba(0,0,0,0.25)",
              textAlign: "center",
            }}
          >
            <p
              style={{
                margin: 0,
                fontSize: "20px",
                fontWeight: 700,
                lineHeight: 1.4,
              }}
            >
              "Tu estado físico dice 'sofá', pero tu corazón dice 'Champions'. ¡Vamos a reservar!"
            </p>
          </div>

          <div>
            <IonButton
              expand="block"
              routerLink="/login"
              style={{
                height: "52px",
                fontSize: "17px",
                fontWeight: 600,
                marginBottom: "12px",
                "--border-radius": "12px",
                "--background": "#1877f2",
                "--background-hover": "#166fe5",
                "--background-activated": "#1565d8",
              }}
            >
              <IonIcon icon={football} aria-hidden="true" style={{ marginRight: "8px" }} />
              RESERVA YA
            </IonButton>
          </div>
        </div>
      </IonContent>
    </IonPage>
  );
};

export default Welcome;
