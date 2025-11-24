# ✅ GUÍA WEBSOCKET PARA POSTMAN - FUNCIONANDO

## 🚀 Servidor WebSocket Nativo

**URL:** `ws://localhost:3001`

**Estado:** ✅ **FUNCIONANDO** - Servidor manual en puerto 3001

---

## 📋 PASO A PASO - CONEXIÓN EN POSTMAN

### 1️⃣ Abrir Nueva Pestaña WebSocket

1. En Postman, click en **"New"** → **"WebSocket"**
2. O usa el botón **"+"** y cambia a **"WebSocket"**

### 2️⃣ Configurar Conexión

```
URL: ws://localhost:3001
```

**NO uses:**
- ❌ `ws://localhost:3000/notifications` (Socket.IO - incompatible)
- ❌ `http://` o `https://` (debe ser `ws://`)

### 3️⃣ Conectar

1. Click en **"Connect"**
2. Deberías ver el mensaje de bienvenida:

```json
{
  "event": "connected",
  "message": "Conectado al servidor WebSocket nativo",
  "timestamp": "2024-11-24T12:03:51.123Z",
  "clientCount": 1
}
```

### 4️⃣ Recibir Notificaciones en Tiempo Real

Una vez conectado, recibirás eventos automáticamente cuando:

- ✅ Se cree una **nueva simulación** → evento: `simulation.created`
- ✅ Se actualice una **simulación** → evento: `simulation.updated`
- ✅ Se cree una **solicitud de préstamo** → evento: `request.created`
- ✅ Se actualice una **solicitud** → evento: `request.updated`
- ✅ Se agregue un **documento** → evento: `document.uploaded`

---

## 🧪 PROBAR NOTIFICACIONES

### Método 1: Crear Simulación (REST API)

**Endpoint:** `POST http://localhost:3000/loan/simulations`

**Body:**
```json
{
  "loanAmount": 75000,
  "months": 48
}
```

**PowerShell:**
```powershell
$body = '{"loanAmount":75000,"months":48}'
Invoke-WebRequest -Uri "http://localhost:3000/loan/simulations" -Method POST -ContentType "application/json" -Body $body
```

**Notificación WebSocket recibida:**
```json
{
  "event": "simulation.created",
  "data": {
    "id": "uuid-aqui",
    "loanAmount": 75000,
    "months": 48,
    "monthlyPayment": 1875.45,
    "totalInterest": 15021.60,
    "totalPayment": 90021.60,
    "interestRate": 0.12,
    "createdAt": "2024-11-24T12:10:00.000Z"
  },
  "timestamp": "2024-11-24T12:10:00.123Z"
}
```

### Método 2: Crear Solicitud de Préstamo

**Endpoint:** `POST http://localhost:3000/loan/requests`

**Body:**
```json
{
  "fullName": "María García",
  "documentNumber": "87654321",
  "email": "maria@example.com",
  "phone": "555-5678",
  "requestedAmount": 60000,
  "requestedMonths": 24
}
```

**PowerShell:**
```powershell
$body = '{"fullName":"María García","documentNumber":"87654321","email":"maria@example.com","phone":"555-5678","requestedAmount":60000,"requestedMonths":24}'
Invoke-WebRequest -Uri "http://localhost:3000/loan/requests" -Method POST -ContentType "application/json" -Body $body
```

**Notificación WebSocket recibida:**
```json
{
  "event": "request.created",
  "data": {
    "id": "uuid-aqui",
    "fullName": "María García",
    "documentNumber": "87654321",
    "email": "maria@example.com",
    "phone": "555-5678",
    "requestedAmount": 60000,
    "requestedMonths": 24,
    "status": "pending",
    "createdAt": "2024-11-24T12:15:00.000Z"
  },
  "timestamp": "2024-11-24T12:15:00.123Z"
}
```

### Método 3: Webhook Manual (Desarrollo)

**Endpoint:** `POST http://localhost:3000/webhook/notificaciones`

**Body:**
```json
{
  "event": "test.notification",
  "data": {
    "message": "Prueba de notificación personalizada",
    "priority": "high"
  }
}
```

**PowerShell:**
```powershell
$body = '{"event":"test.notification","data":{"message":"Prueba desde PowerShell","priority":"high"}}'
Invoke-WebRequest -Uri "http://localhost:3000/webhook/notificaciones" -Method POST -ContentType "application/json" -Body $body
```

---

## 🔍 VERIFICAR CONEXIÓN

### Logs del Servidor

Cuando te conectas desde Postman, verás en la consola:

```
[NativeWebSocketGateway] ✅ Cliente conectado. Total: 1
```

Cuando te desconectas:

```
[NativeWebSocketGateway] ❌ Cliente desconectado. Total: 0
```

Cuando se envía una notificación:

```
[NativeWebSocketGateway] 📤 Broadcast: simulation.created a 1 clientes
```

---

## 🛠️ SOLUCIÓN DE PROBLEMAS

### ❌ "Error: socket hang up"

**Causa:** Servidor no está corriendo o puerto incorrecto

**Solución:**
```powershell
# Verificar que el servidor esté corriendo
cd c:\Users\morap\OneDrive\Desktop\examen\loan-simulator
npm run start:dev

# Esperar a ver:
# [NativeWebSocketGateway] 🚀 WebSocket Nativo inicializado en puerto 3001
```

### ❌ "Connection refused"

**Causa:** Puerto 3001 bloqueado o en uso

**Solución:**
```powershell
# Verificar puerto
Get-NetTCPConnection -LocalPort 3001

# Si no muestra nada, reinicia el servidor
```

### ❌ "No recibo notificaciones"

**Verificar:**
1. ✅ Conexión WebSocket establecida (mensaje "connected")
2. ✅ Crear datos usando REST API (no GraphQL)
3. ✅ Revisar logs del servidor para confirmar broadcast

---

## 🎯 DIFERENCIAS: Socket.IO vs WebSocket Nativo

| Característica | Socket.IO (Puerto 3000) | WebSocket Nativo (Puerto 3001) |
|---|---|---|
| **Protocolo** | Propietario | RFC 6455 estándar |
| **Postman** | ❌ Incompatible | ✅ Compatible |
| **Navegador** | ✅ Compatible | ✅ Compatible |
| **Namespace** | ✅ `/notifications` | ❌ No soporta |
| **Rooms** | ✅ Soporta | ❌ No soporta |
| **Fallback** | ✅ Long-polling | ❌ Solo WebSocket |
| **URL** | `ws://localhost:3000/notifications` | `ws://localhost:3001` |

---

## 📊 ARQUITECTURA ACTUALIZADA

```
┌────────────────┐
│   REST API     │ → POST /loan/simulations
│  (Puerto 3000) │ → POST /loan/requests
└────────┬───────┘
         │
         ↓
┌────────────────┐
│ Webhook Service│ → Intermediario
└───────┬────────┘
        │
        ├─────────────────────────┐
        │                         │
        ↓                         ↓
┌───────────────┐      ┌──────────────────┐
│  Socket.IO    │      │ WebSocket Nativo │
│ (Navegadores) │      │   (Postman)      │
│ Puerto 3000   │      │   Puerto 3001    │
└───────────────┘      └──────────────────┘
```

---

## ✅ CHECKLIST RÁPIDO

- [ ] Servidor corriendo: `npm run start:dev`
- [ ] Ver log: "WebSocket Nativo inicializado en puerto 3001"
- [ ] Postman: Nueva pestaña WebSocket
- [ ] URL: `ws://localhost:3001`
- [ ] Click "Connect"
- [ ] Ver mensaje "connected"
- [ ] Crear simulación con REST API
- [ ] Recibir notificación en Postman

---

## 📝 DATOS DE PRUEBA

### IDs Existentes

```
Simulation ID: 83e9d29d-8e80-46bb-8e95-7b64b46b0459
Request ID: 1c835001-0478-46cb-9074-e3125e300bb7
```

### Crear Nueva Simulación

```powershell
$body = '{"loanAmount":100000,"months":60}'
Invoke-WebRequest -Uri "http://localhost:3000/loan/simulations" -Method POST -ContentType "application/json" -Body $body
```

---

## 🎉 ¡LISTO!

Tu WebSocket ahora funciona en Postman. Cualquier operación CRUD en la REST API enviará notificaciones automáticamente a todos los clientes conectados.

**Recuerda:** Socket.IO (puerto 3000) es para navegadores, WebSocket Nativo (puerto 3001) es para Postman.
