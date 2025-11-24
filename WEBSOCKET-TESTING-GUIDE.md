# 🔔 Guía de Testing: WebSocket con Postman

## 📋 Arquitectura Implementada

```
REST Controller (POST/PUT)
    ↓
POST /webhook/notificaciones (WebhookController)
    ↓
WebhookService (lógica de intermediación)
    ↓
NotificationsGateway (WebSocket)
    ↓
Clientes conectados (Postman WebSocket Client)
```

**IMPORTANTE:** El REST NO se comunica directamente con el WebSocket. Siempre pasa por el Webhook como intermediario.

---

## 🚀 Configuración Inicial

### 1. Iniciar el Servidor

```powershell
cd c:\Users\morap\OneDrive\Desktop\examen\loan-simulator
npm run start:dev
```

El servidor estará disponible en:
- **REST API**: `http://localhost:3000`
- **WebSocket**: `ws://localhost:3000/notifications`

---

## 🔌 Conectar Cliente WebSocket en Postman

### Opción 1: Postman Desktop (Recomendado)

1. **Abrir Postman Desktop**
2. Hacer clic en **"New"** → **"WebSocket Request"**
3. En la barra de URL, ingresar:
   ```
   ws://localhost:3000/notifications
   ```
4. Hacer clic en **"Connect"**
5. Verás el mensaje de conexión exitosa:
   ```json
   {
     "message": "Conectado al sistema de notificaciones",
     "clientId": "abc123...",
     "timestamp": "2025-11-24T10:00:00.000Z"
   }
   ```

### Opción 2: Cliente Socket.IO Web

Si prefieres un cliente web, puedes crear un archivo HTML:

```html
<!DOCTYPE html>
<html>
<head>
  <title>WebSocket Test Client</title>
  <script src="https://cdn.socket.io/4.5.4/socket.io.min.js"></script>
</head>
<body>
  <h1>Notifications Client</h1>
  <div id="status">Desconectado</div>
  <div id="messages"></div>

  <script>
    const socket = io('ws://localhost:3000/notifications');
    
    socket.on('connect', () => {
      document.getElementById('status').textContent = 'Conectado: ' + socket.id;
    });
    
    socket.on('connection:success', (data) => {
      console.log('Conexión exitosa:', data);
      addMessage('SYSTEM', JSON.stringify(data, null, 2));
    });
    
    // Escuchar todos los eventos
    socket.onAny((eventName, data) => {
      console.log(`Evento recibido: ${eventName}`, data);
      addMessage(eventName, JSON.stringify(data, null, 2));
    });
    
    socket.on('disconnect', () => {
      document.getElementById('status').textContent = 'Desconectado';
    });
    
    function addMessage(event, message) {
      const div = document.createElement('div');
      div.innerHTML = `<strong>${event}:</strong><pre>${message}</pre>`;
      document.getElementById('messages').appendChild(div);
    }
  </script>
</body>
</html>
```

---

## 📡 Eventos WebSocket Disponibles

### Eventos del Sistema

| Evento | Descripción | Cuándo se emite |
|--------|-------------|-----------------|
| `connection:success` | Confirmación de conexión | Al conectarse al WebSocket |

### Eventos de Notificaciones

| Evento | Tipo de Operación | Ejemplo |
|--------|-------------------|---------|
| `simulation:created` | POST /loan/simulations | Nueva simulación creada |
| `simulation:updated` | PUT /loan/simulations/:id | Simulación actualizada |
| `request:created` | POST /loan/requests | Nueva solicitud creada |
| `request:updated` | PATCH /loan/requests/:id | Solicitud aprobada/rechazada |
| `payment:updated` | PUT /loan/payment-schedules/:id | Cronograma actualizado |
| `document:created` | POST /loan/requests/:id/documents | Documento subido |
| `document:updated` | PUT /loan/documents/:id | Documento actualizado |

---

## 🧪 Testing del Flujo Completo

### Test 1: Crear Simulación (simulation:created)

**Paso 1: Conectar WebSocket en Postman**
- URL: `ws://localhost:3000/notifications`
- Click en **"Connect"**
- Dejar la ventana abierta

**Paso 2: Crear Simulación vía REST**
```http
POST http://localhost:3000/loan/simulations
Content-Type: application/json

{
  "loanAmount": 50000,
  "months": 24
}
```

**Paso 3: Verificar en WebSocket**

Deberías recibir automáticamente:
```json
{
  "id": "notif_1732451234567_abc123",
  "entity": "simulation",
  "operation": "created",
  "resourceId": "uuid-simulation-123",
  "data": {
    "loanAmount": 50000,
    "months": 24,
    "monthlyPayment": 2438.41,
    "totalAmount": 58521.84,
    "message": "💰 Nueva simulación de préstamo creada"
  },
  "timestamp": "2025-11-24T10:30:00.000Z"
}
```

**Evento escuchado:** `simulation:created`

---

### Test 2: Actualizar Simulación (simulation:updated)

**REST Request:**
```http
PUT http://localhost:3000/loan/simulations/{{simulation_id}}
Content-Type: application/json

{
  "loanAmount": 60000,
  "months": 36
}
```

**WebSocket Response:**
```json
{
  "id": "notif_1732451234568_def456",
  "entity": "simulation",
  "operation": "updated",
  "resourceId": "uuid-simulation-123",
  "data": {
    "loanAmount": 60000,
    "months": 36,
    "monthlyPayment": 2083.86,
    "message": "🔄 Simulación actualizada con nuevo cronograma"
  },
  "timestamp": "2025-11-24T10:32:00.000Z"
}
```

**Evento:** `simulation:updated`

---

### Test 3: Crear Solicitud (request:created)

**REST Request:**
```http
POST http://localhost:3000/loan/requests
Content-Type: application/json

{
  "fullName": "Juan Pérez García",
  "documentNumber": "12345678A",
  "email": "juan.perez@example.com",
  "phone": "+34600123456",
  "requestedAmount": 50000,
  "months": 24,
  "monthlyIncome": 3500,
  "employmentType": "permanent",
  "yearsEmployed": 5
}
```

**WebSocket Response:**
```json
{
  "id": "notif_1732451234569_ghi789",
  "entity": "request",
  "operation": "created",
  "resourceId": "uuid-request-456",
  "data": {
    "fullName": "Juan Pérez García",
    "requestedAmount": 50000,
    "status": "pending",
    "message": "📝 Nueva solicitud de préstamo: Juan Pérez García"
  },
  "timestamp": "2025-11-24T10:35:00.000Z"
}
```

**Evento:** `request:created`

---

### Test 4: Aprobar Solicitud (request:updated)

**REST Request:**
```http
PATCH http://localhost:3000/loan/requests/{{request_id}}
Content-Type: application/json

{
  "status": "approved",
  "approvedAmount": 45000,
  "approvalDate": "2025-11-24T10:00:00Z"
}
```

**WebSocket Response:**
```json
{
  "id": "notif_1732451234570_jkl012",
  "entity": "request",
  "operation": "updated",
  "resourceId": "uuid-request-456",
  "data": {
    "fullName": "Juan Pérez García",
    "status": "approved",
    "approvedAmount": 45000,
    "message": "✅ Solicitud aprobada: Juan Pérez García"
  },
  "timestamp": "2025-11-24T10:40:00.000Z"
}
```

**Evento:** `request:updated`

---

### Test 5: Subir Documento (document:created)

**REST Request:**
```http
POST http://localhost:3000/loan/requests/{{request_id}}/documents
Content-Type: multipart/form-data

file: [seleccionar archivo]
documentType: identity
```

**WebSocket Response:**
```json
{
  "id": "notif_1732451234571_mno345",
  "entity": "document",
  "operation": "created",
  "resourceId": "uuid-request-456",
  "data": {
    "originalName": "DNI_Juan_Perez.pdf",
    "documentType": "identity",
    "fileSize": 1048576,
    "message": "📎 Nuevo documento adjunto: identity"
  },
  "timestamp": "2025-11-24T10:45:00.000Z"
}
```

**Evento:** `document:created`

---

### Test 6: Actualizar Cronograma (payment:updated)

**REST Request:**
```http
PUT http://localhost:3000/loan/payment-schedules/{{payment_id}}
Content-Type: application/json

{
  "payment": 2500.00,
  "principal": 2000.00,
  "interest": 500.00,
  "balance": 45000.00
}
```

**WebSocket Response:**
```json
{
  "id": "notif_1732451234572_pqr678",
  "entity": "payment",
  "operation": "updated",
  "resourceId": "uuid-payment-789",
  "data": {
    "month": 1,
    "payment": 2500.00,
    "balance": 45000.00,
    "message": "💳 Cronograma de pago actualizado"
  },
  "timestamp": "2025-11-24T10:50:00.000Z"
}
```

**Evento:** `payment:updated`

---

## 🔍 Verificar Arquitectura del Webhook

### Endpoint 1: POST /webhook/notificaciones

Este endpoint es invocado automáticamente por el REST. También puedes probarlo manualmente:

```http
POST http://localhost:3000/webhook/notificaciones
Content-Type: application/json

{
  "entity": "simulation",
  "operation": "created",
  "resourceId": "test-123",
  "data": {
    "loanAmount": 50000,
    "months": 24
  }
}
```

**Respuesta:**
```json
{
  "success": true,
  "message": "Notificación simulation.created procesada correctamente"
}
```

**Verificar en WebSocket:** Deberías recibir el evento `simulation:created`

---

### Endpoint 2: GET /webhook/notificaciones/history

Obtiene el historial de las últimas 100 notificaciones procesadas:

```http
GET http://localhost:3000/webhook/notificaciones/history
```

**Respuesta:**
```json
{
  "history": [
    {
      "entity": "simulation",
      "operation": "created",
      "resourceId": "uuid-123",
      "data": { ... },
      "timestamp": "2025-11-24T10:30:00.000Z"
    },
    {
      "entity": "request",
      "operation": "updated",
      "resourceId": "uuid-456",
      "data": { ... },
      "timestamp": "2025-11-24T10:35:00.000Z"
    }
  ]
}
```

---

### Endpoint 3: GET /webhook/stats

Obtiene estadísticas del sistema de notificaciones:

```http
GET http://localhost:3000/webhook/stats
```

**Respuesta:**
```json
{
  "connectedClients": 2,
  "totalNotifications": 15,
  "byEntity": {
    "simulation": 5,
    "request": 6,
    "payment": 2,
    "document": 2
  },
  "byOperation": {
    "created": 10,
    "updated": 5
  },
  "lastNotification": {
    "entity": "document",
    "operation": "created",
    "resourceId": "uuid-789",
    "timestamp": "2025-11-24T10:50:00.000Z"
  }
}
```

---

## 📊 Tabla de Verificación de Flujo

| # | Acción REST | Endpoint | Webhook Invocado | Evento WebSocket | ✅ |
|---|-------------|----------|------------------|------------------|---|
| 1 | POST simulation | `/loan/simulations` | ✅ `/webhook/notificaciones` | `simulation:created` | |
| 2 | PUT simulation | `/loan/simulations/:id` | ✅ `/webhook/notificaciones` | `simulation:updated` | |
| 3 | POST request | `/loan/requests` | ✅ `/webhook/notificaciones` | `request:created` | |
| 4 | PATCH request | `/loan/requests/:id` | ✅ `/webhook/notificaciones` | `request:updated` | |
| 5 | POST document | `/loan/requests/:id/documents` | ✅ `/webhook/notificaciones` | `document:created` | |
| 6 | PUT document | `/loan/documents/:id` | ✅ `/webhook/notificaciones` | `document:updated` | |
| 7 | PUT payment | `/loan/payment-schedules/:id` | ✅ `/webhook/notificaciones` | `payment:updated` | |

---

## 🛠️ Troubleshooting

### Problema 1: No recibo notificaciones en WebSocket

**Solución:**
1. Verificar que el WebSocket esté conectado (estado "Connected" en Postman)
2. Verificar logs del servidor en la terminal:
   ```
   [NotificationsGateway] ✅ Cliente conectado: abc123
   [WebhookService] 📥 Webhook recibido: simulation.created
   [NotificationsGateway] 📢 Emitiendo evento global: simulation:created
   ```
3. Si no ves logs, verificar que el webhook se está invocando

### Problema 2: Webhook no se invoca desde REST

**Solución:**
1. Verificar que `WebhookService` está inyectado en `LoanController`
2. Verificar logs del controlador:
   ```
   [LoanController] Creating simulation...
   [WebhookService] 📥 Webhook recibido...
   ```
3. Si falta inyección, verificar `LoanModule` importa `NotificationsModule`

### Problema 3: Error "Cannot find module socket.io"

**Solución:**
```bash
npm install @nestjs/websockets @nestjs/platform-socket.io socket.io
npm run start:dev
```

### Problema 4: WebSocket se desconecta constantemente

**Solución:**
1. Verificar que usas Postman Desktop (no web)
2. Verificar que el servidor no se está reiniciando
3. Revisar CORS en `notifications.gateway.ts` (debe permitir todas las conexiones)

---

## 📝 Workflow Completo de Testing

### Sesión de Testing Recomendada (15 minutos)

**Preparación (2 min):**
1. ✅ Iniciar servidor: `npm run start:dev`
2. ✅ Abrir Postman Desktop
3. ✅ Conectar WebSocket: `ws://localhost:3000/notifications`
4. ✅ Importar colección REST: `postman-collection.json`

**Testing de Simulaciones (3 min):**
5. ✅ POST simulación → verificar evento `simulation:created`
6. ✅ PUT simulación → verificar evento `simulation:updated`
7. ✅ GET cronograma → (no genera evento, solo consulta)

**Testing de Solicitudes (5 min):**
8. ✅ POST solicitud → verificar evento `request:created`
9. ✅ POST documento DNI → verificar evento `document:created`
10. ✅ POST documento nómina → verificar evento `document:created`
11. ✅ PATCH aprobar solicitud → verificar evento `request:updated`

**Testing de Cronogramas (2 min):**
12. ✅ GET cronograma pendiente
13. ✅ PUT actualizar pago → verificar evento `payment:updated`

**Verificación Final (3 min):**
14. ✅ GET `/webhook/stats` → verificar contadores
15. ✅ GET `/webhook/notificaciones/history` → revisar historial
16. ✅ Contar eventos recibidos en WebSocket (deberían ser 7+)

---

## 🎯 Criterios de Éxito

El sistema funciona correctamente si:

- ✅ Cada operación POST/PUT en REST genera un evento WebSocket
- ✅ Los eventos llegan en tiempo real (< 100ms)
- ✅ El webhook actúa como intermediario (REST → Webhook → WebSocket)
- ✅ Los mensajes están enriquecidos con iconos y descripciones
- ✅ Las estadísticas se actualizan correctamente
- ✅ Múltiples clientes pueden conectarse simultáneamente
- ✅ No hay comunicación directa REST → WebSocket

---

## 📚 Resumen de Endpoints

### REST API (Puerto 3000)
- POST `/loan/simulations` → crea + notifica
- PUT `/loan/simulations/:id` → actualiza + notifica
- POST `/loan/requests` → crea + notifica
- PATCH `/loan/requests/:id` → actualiza + notifica
- POST `/loan/requests/:id/documents` → sube + notifica
- PUT `/loan/documents/:id` → actualiza + notifica
- PUT `/loan/payment-schedules/:id` → actualiza + notifica

### Webhook API
- POST `/webhook/notificaciones` → procesa notificación
- GET `/webhook/notificaciones/history` → historial
- GET `/webhook/stats` → estadísticas

### WebSocket
- `ws://localhost:3000/notifications` → conexión
- Eventos: `simulation:*`, `request:*`, `payment:*`, `document:*`

---

**¡Sistema de notificaciones en tiempo real completamente funcional! 🎉**

Flujo verificado: **REST → Webhook → WebSocket → Cliente**
