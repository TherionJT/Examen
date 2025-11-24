# 🔌 WebSocket + GraphQL - Guía Postman

## 🚀 Servidores Disponibles

| Tipo | Puerto | URL | Compatible con |
|------|--------|-----|----------------|
| **WebSocket Nativo** | 3001 | `ws://localhost:3001` | ✅ Postman, navegador |
| Socket.IO | 3000 | `ws://localhost:3000/notifications` | ❌ Solo navegador/Socket.IO client |
| GraphQL | 3000 | `http://localhost:3000/graphql` | ✅ Postman, navegador, Apollo |
| REST API | 3000 | `http://localhost:3000/loan/*` | ✅ Postman, navegador |

---

## 📡 WEBSOCKET EN POSTMAN (Puerto 3001)

### Paso 1: Crear Request WebSocket

1. **New → WebSocket**
2. URL: `ws://localhost:3001`
3. Click **Connect**

### Paso 2: Verificar Conexión

Deberías recibir inmediatamente:

```json
{
  "event": "connected",
  "message": "Conectado al servidor WebSocket nativo",
  "timestamp": "2025-11-24T11:30:00.000Z",
  "clientCount": 1
}
```

### Paso 3: Probar Notificaciones

**Opción A: Crear simulación via REST (dispara WebSocket)**

Abrir nueva pestaña REST en Postman:

```http
POST http://localhost:3000/loan/simulations
Content-Type: application/json

{
  "montoSolicitado": 50000,
  "tasaInteresAnual": 12,
  "plazoMeses": 36
}
```

**Respuesta esperada en WebSocket:**

```json
{
  "event": "simulation:created",
  "data": {
    "id": "notif_1732458000_abc123",
    "entity": "simulation",
    "operation": "created",
    "resourceId": 1,
    "data": {
      "montoSolicitado": 50000,
      "tasaInteresAnual": 12,
      "plazoMeses": 36,
      "message": "💰 Nueva simulación de préstamo creada"
    },
    "timestamp": "2025-11-24T11:30:00.000Z"
  },
  "timestamp": "2025-11-24T11:30:00.000Z"
}
```

---

## 🔷 GRAPHQL EN POSTMAN

### Paso 1: Crear Request GraphQL

1. **New → HTTP**
2. Method: **POST**
3. URL: `http://localhost:3000/graphql`
4. Body → **GraphQL**

### Paso 2: Query 1 - Simulación con Análisis

**IMPORTANTE:** Primero crea datos con el archivo `setup-test-data.http`

**Reemplaza el ID con el UUID que obtuviste al crear la simulación**

```graphql
query SimulacionConAnalisis {
  loanSimulationWithAnalysis(id: "83e9d29d-8e80-46bb-8e95-7b64b46b0459") {
    id
    montoSolicitado
    tasaInteresAnual
    plazoMeses
    pagoMensual
    totalIntereses
    totalPagar
    fechaSimulacion
    costoFinancieroTotal
    porcentajeCostoFinanciero
    cronogramaPagos {
      numeroPago
      montoPago
      capital
      interes
      saldoPendiente
      fechaPago
    }
  }
}
```

**💡 Para obtener tu ID:**
1. Ejecuta: `GET http://localhost:3000/loan/simulations`
2. Copia el `id` del primer resultado
3. Reemplázalo en la query de arriba

**Respuesta esperada:**

```json
{
  "data": {
    "loanSimulationWithAnalysis": {
      "id": 1,
      "montoSolicitado": 50000,
      "tasaInteresAnual": 12,
      "plazoMeses": 36,
      "pagoMensual": 1662.76,
      "totalIntereses": 9859.36,
      "totalPagar": 59859.36,
      "fechaSimulacion": "2025-11-24T11:30:00.000Z",
      "costoFinancieroTotal": 9859.36,
      "porcentajeCostoFinanciero": 19.72,
      "cronogramaPagos": [
        {
          "numeroPago": 1,
          "montoPago": 1662.76,
          "capital": 1162.76,
          "interes": 500,
          "saldoPendiente": 48837.24,
          "fechaPago": "2025-12-24"
        }
        // ... más pagos
      ]
    }
  }
}
```

### Paso 3: Query 2 - Solicitud con Documentos

```graphql
query SolicitudConDocumentos {
  loanRequestWithDocuments(id: "1c835001-0478-46cb-9074-e3125e300bb7") {
    id
    montoSolicitado
    plazoMeses
    proposito
    ingresoMensual
    estado
    fechaSolicitud
    relacionDeudaIngreso
    documentosPendientes
    documentosAprobados
    documentacionCompleta
    estadoDetallado
    documentos {
      id
      tipoDocumento
      nombreArchivo
      estadoValidacion
      esValido
    }
  }
}
```

**💡 Para obtener tu ID:**
1. Ejecuta: `GET http://localhost:3000/loan/requests`
2. Copia el `id` del primer resultado
3. Reemplázalo en la query de arriba

### Paso 4: Query 3 - Insights de Aprobación

```graphql
query InsightsAprobacion {
  loanApprovalInsights(ingresoMensual: 4500) {
    estadisticas {
      totalSolicitudes
      aprobadas
      rechazadas
      pendientes
      tasaAprobacion
      montoPromedioAprobado
    }
    recomendaciones
    capacidadPrestamoMaxima
    plazoRecomendado
  }
}
```

**Respuesta esperada:**

```json
{
  "data": {
    "loanApprovalInsights": {
      "estadisticas": {
        "totalSolicitudes": 5,
        "aprobadas": 3,
        "rechazadas": 1,
        "pendientes": 1,
        "tasaAprobacion": 60,
        "montoPromedioAprobado": 45000
      },
      "recomendaciones": [
        "Ingreso medio: elegible para préstamos estándar",
        "Se recomienda mantener DTI por debajo del 35%",
        "Plazo recomendado: 60 meses",
        "Tasa de aprobación moderada: asegurar documentación completa"
      ],
      "capacidadPrestamoMaxima": 94500,
      "plazoRecomendado": 60
    }
  }
}
```

---

## 🧪 Flujo Completo de Prueba

### 1. Preparar Datos (REST)

```http
### Crear Simulación
POST http://localhost:3000/loan/simulations
Content-Type: application/json

{
  "loanAmount": 50000,
  "months": 36
}

### Crear Solicitud
POST http://localhost:3000/loan/requests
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

### 2. Conectar WebSocket (Postman)

- Nueva pestaña WebSocket
- URL: `ws://localhost:3001`
- Click Connect
- Dejar abierto para ver notificaciones en tiempo real

### 3. Probar GraphQL (Postman)

- Nueva pestaña HTTP POST
- URL: `http://localhost:3000/graphql`
- Body → GraphQL
- Ejecutar las 3 queries de arriba

### 4. Crear más datos y ver notificaciones

Cada vez que crees/actualices datos vía REST:

```http
POST http://localhost:3000/loan/requests
```

Verás notificaciones automáticamente en la pestaña WebSocket:

```json
{
  "event": "request:created",
  "data": { ... },
  "timestamp": "..."
}
```

---

## 🎯 Transformaciones de Datos (GraphQL vs REST)

| Campo GraphQL | Origen | Cálculo |
|--------------|--------|---------|
| `costoFinancieroTotal` | REST: `totalIntereses` | Directo |
| `porcentajeCostoFinanciero` | **CALCULADO** | `(totalIntereses / montoSolicitado) * 100` |
| `relacionDeudaIngreso` | **CALCULADO** | `(pagoMensual / ingresoMensual) * 100` |
| `documentacionCompleta` | **AGREGADO** | `documentosPendientes === 0 && docs.length > 0` |
| `estadoValidacion` | **TRANSFORMADO** | Mapeo de estado REST |
| `capacidadPrestamoMaxima` | **CALCULADO** | `ingresoMensual * 0.35 * 12 * 5` |
| `recomendaciones` | **GENERADO** | Lógica según ingreso |

---

## ⚠️ Solución de Problemas

### WebSocket no conecta en Postman

1. ✅ Verifica que el servidor esté corriendo
2. ✅ Usa puerto **3001** (no 3000/notifications)
3. ✅ URL debe ser `ws://localhost:3001` (sin `/notifications`)
4. ✅ Verifica en logs del servidor: `WebSocket Nativo inicializado en puerto 3001`

### GraphQL devuelve error

**Error: "Cannot return null for non-nullable field"**

- **Causa:** No hay datos en la base de datos
- **Solución:** Ejecuta `setup-test-data.http` primero

**Error: "Error al obtener simulación"**

- **Causa:** ID no existe
- **Solución:** Verifica IDs con `GET http://localhost:3000/loan/simulations`

### WebSocket no recibe notificaciones

1. ✅ Verifica que WebSocket esté conectado (mensaje de bienvenida recibido)
2. ✅ Crea/actualiza datos vía REST (no GraphQL)
3. ✅ GraphQL **NO** dispara notificaciones (solo lee datos)
4. ✅ Solo POST/PUT/DELETE en REST disparan WebSocket

---

## 📋 Colección Postman

### Estructura Recomendada

```
Loan Simulator
├── 📁 REST API
│   ├── POST Create Simulation
│   ├── GET All Simulations
│   ├── POST Create Request
│   └── GET All Requests
├── 📁 GraphQL
│   ├── Query: Simulation with Analysis
│   ├── Query: Request with Documents
│   └── Query: Approval Insights
└── 📁 WebSocket
    └── WS Connect ws://localhost:3001
```

### Variables de Entorno

```json
{
  "rest_url": "http://localhost:3000",
  "graphql_url": "http://localhost:3000/graphql",
  "websocket_url": "ws://localhost:3001"
}
```

---

## ✅ Checklist de Validación

- [ ] ✅ WebSocket conecta en `ws://localhost:3001`
- [ ] ✅ Mensaje de bienvenida recibido en WebSocket
- [ ] ✅ Crear simulación vía REST dispara notificación WebSocket
- [ ] ✅ GraphQL Query 1 devuelve simulación con campos transformados
- [ ] ✅ GraphQL Query 2 devuelve solicitud con DTI calculado
- [ ] ✅ GraphQL Query 3 devuelve insights con recomendaciones
- [ ] ✅ `costoFinancieroTotal` existe en GraphQL pero NO en REST
- [ ] ✅ `porcentajeCostoFinanciero` calculado correctamente
- [ ] ✅ `relacionDeudaIngreso` calculado correctamente
- [ ] ✅ WebSocket muestra eventos en tiempo real

---

**🎉 ¡Todo listo! WebSocket nativo funciona en Postman y GraphQL consume REST con transformaciones.**
