# 📡 REST API - Todos los Endpoints

**Base URL:** `http://localhost:3000`

---

## 💰 SIMULACIONES DE PRÉSTAMO

### ✅ Crear Simulación
```http
POST /loan/simulations
Content-Type: application/json

{
  "loanAmount": 50000,
  "months": 36
}
```

### ✅ Listar Todas las Simulaciones
```http
GET /loan/simulations
```

### ✅ Obtener Simulación por ID
```http
GET /loan/simulations/{id}
```
Ejemplo: `GET /loan/simulations/83e9d29d-8e80-46bb-8e95-7b64b46b0459`

### ✅ Actualizar Simulación
```http
PUT /loan/simulations/{id}
Content-Type: application/json

{
  "loanAmount": 60000,
  "months": 48
}
```

### ✅ Eliminar Simulación
```http
DELETE /loan/simulations/{id}
```

### ✅ Obtener Cronograma de Pagos de una Simulación
```http
GET /loan/simulations/{id}/payment-schedules
```

### ✅ Obtener Cronograma de Pagos Pendientes
```http
GET /loan/simulations/{id}/payment-schedules/pending
```

---

## 📋 SOLICITUDES DE PRÉSTAMO

### ✅ Crear Solicitud
```http
POST /loan/requests
Content-Type: application/json

{
  "fullName": "Juan Pérez",
  "documentNumber": "12345678",
  "email": "juan@example.com",
  "phone": "555-1234",
  "requestedAmount": 50000,
  "requestedMonths": 36
}
```

### ✅ Listar Todas las Solicitudes
```http
GET /loan/requests
```

### ✅ Obtener Solicitud por ID
```http
GET /loan/requests/{id}
```
Ejemplo: `GET /loan/requests/1c835001-0478-46cb-9074-e3125e300bb7`

### ✅ Actualizar Solicitud
```http
PATCH /loan/requests/{id}
Content-Type: application/json

{
  "status": "approved"
}
```

### ✅ Eliminar Solicitud
```http
DELETE /loan/requests/{id}
```

### ✅ Agregar Documento a Solicitud
```http
POST /loan/requests/{id}/documents
Content-Type: application/json

{
  "documentType": "ID",
  "fileName": "cedula.pdf",
  "fileUrl": "https://example.com/docs/cedula.pdf"
}
```

### ✅ Listar Documentos de una Solicitud
```http
GET /loan/requests/{id}/documents
```

### ✅ Obtener Solicitud con Documentos Completos
```http
GET /loan/requests/{id}/documents/full
```

---

## 📄 DOCUMENTOS

### ✅ Listar Todos los Documentos
```http
GET /loan/documents
```

### ✅ Obtener Documento por ID con Detalles
```http
GET /loan/documents/{id}/detail
```

### ✅ Actualizar Documento
```http
PUT /loan/documents/{id}
Content-Type: application/json

{
  "validationStatus": "approved"
}
```

### ✅ Eliminar Documento
```http
DELETE /loan/documents/{id}
```

### ✅ Listar Documentos por Tipo
```http
GET /loan/documents/type/{type}
```
Ejemplo: `GET /loan/documents/type/ID`

### ✅ Obtener Estadísticas de Documentos
```http
GET /loan/documents/statistics/all
```

---

## 📅 CRONOGRAMAS DE PAGO

### ✅ Listar Todos los Cronogramas
```http
GET /loan/payment-schedules
```

### ✅ Obtener Cronograma por ID
```http
GET /loan/payment-schedules/{id}
```

### ✅ Actualizar Cronograma
```http
PUT /loan/payment-schedules/{id}
Content-Type: application/json

{
  "paymentStatus": "paid"
}
```

### ✅ Eliminar Cronograma
```http
DELETE /loan/payment-schedules/{id}
```

---

## 🔔 WEBHOOK (Notificaciones)

### ✅ Enviar Notificación Manual
```http
POST /webhook/notificaciones
Content-Type: application/json

{
  "event": "test.notification",
  "data": {
    "message": "Prueba de notificación"
  }
}
```

### ✅ Ver Historial de Notificaciones
```http
GET /webhook/notificaciones/history
```

### ✅ Ver Estadísticas del Webhook
```http
GET /webhook/stats
```

---

## 🧪 EJEMPLOS RÁPIDOS EN POWERSHELL

### Crear Simulación
```powershell
$body = '{"loanAmount":50000,"months":36}'
Invoke-WebRequest -Uri "http://localhost:3000/loan/simulations" -Method POST -ContentType "application/json" -Body $body
```

### Crear Solicitud
```powershell
$body = '{"fullName":"Juan Pérez","documentNumber":"12345678","email":"juan@example.com","phone":"555-1234","requestedAmount":50000,"requestedMonths":36}'
Invoke-WebRequest -Uri "http://localhost:3000/loan/requests" -Method POST -ContentType "application/json" -Body $body
```

### Listar Simulaciones
```powershell
Invoke-WebRequest -Uri "http://localhost:3000/loan/simulations" -Method GET
```

### Listar Solicitudes
```powershell
Invoke-WebRequest -Uri "http://localhost:3000/loan/requests" -Method GET
```

---

## 📊 RESUMEN

| Categoría | Endpoints |
|-----------|-----------|
| **Simulaciones** | 7 endpoints |
| **Solicitudes** | 7 endpoints |
| **Documentos** | 6 endpoints |
| **Cronogramas** | 6 endpoints |
| **Webhook** | 3 endpoints |
| **TOTAL** | **29 endpoints REST** |

---

## 🗂️ ARCHIVO DE PRUEBAS

Todos estos endpoints están probados en:

📄 `setup-test-data.http`

Abre ese archivo en VS Code y haz click en "Send Request" sobre cada endpoint.
