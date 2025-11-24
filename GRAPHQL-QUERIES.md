# 🔷 GraphQL Testing Guide

## 📍 Endpoint GraphQL
```
http://localhost:3000/graphql
```

## 🧪 Queries de Prueba

### 1️⃣ Query: Simulación con Análisis Financiero

**Descripción:** Obtiene una simulación con transformaciones de datos (costo financiero total y porcentaje).

```graphql
query SimulacionConAnalisis {
  loanSimulationWithAnalysis(id: 1) {
    id
    montoSolicitado
    tasaInteresAnual
    plazoMeses
    pagoMensual
    totalIntereses
    totalPagar
    fechaSimulacion
    
    # Campos transformados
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

---

### 2️⃣ Query: Solicitud con Análisis de Documentos

**Descripción:** Obtiene una solicitud con análisis de documentación y relación deuda/ingreso calculada.

```graphql
query SolicitudConDocumentos {
  loanRequestWithDocuments(id: 1) {
    id
    montoSolicitado
    plazoMeses
    proposito
    ingresoMensual
    estado
    fechaSolicitud
    
    # Campos transformados
    relacionDeudaIngreso
    documentosPendientes
    documentosAprobados
    documentacionCompleta
    estadoDetallado
    
    documentos {
      id
      tipoDocumento
      nombreArchivo
      fechaSubida
      estado
      
      # Campos transformados
      estadoValidacion
      esValido
    }
  }
}
```

---

### 3️⃣ Query: Insights de Aprobación Agregados

**Descripción:** Obtiene estadísticas agregadas y recomendaciones personalizadas basadas en ingreso.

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

**Prueba con diferentes ingresos:**

```graphql
# Ingreso bajo (< $3000)
query InsightsIngresos {
  bajo: loanApprovalInsights(ingresoMensual: 2500) {
    capacidadPrestamoMaxima
    plazoRecomendado
    recomendaciones
  }
  
  # Ingreso medio ($3000-$4999)
  medio: loanApprovalInsights(ingresoMensual: 3800) {
    capacidadPrestamoMaxima
    plazoRecomendado
    recomendaciones
  }
  
  # Ingreso alto (>= $5000)
  alto: loanApprovalInsights(ingresoMensual: 6500) {
    capacidadPrestamoMaxima
    plazoRecomendado
    recomendaciones
  }
}
```

---

## 🎯 Queries Combinadas

### Análisis Completo de Préstamo

```graphql
query AnalisisCompleto {
  # Simulación con análisis
  simulacion: loanSimulationWithAnalysis(id: 1) {
    id
    montoSolicitado
    pagoMensual
    costoFinancieroTotal
    porcentajeCostoFinanciero
  }
  
  # Solicitud con documentos
  solicitud: loanRequestWithDocuments(id: 1) {
    id
    estado
    relacionDeudaIngreso
    documentacionCompleta
    estadoDetallado
  }
  
  # Insights personalizados
  insights: loanApprovalInsights(ingresoMensual: 4500) {
    estadisticas {
      tasaAprobacion
      montoPromedioAprobado
    }
    recomendaciones
    capacidadPrestamoMaxima
  }
}
```

---

## 📊 Verificar Transformación de Datos

### Comparar REST vs GraphQL

**REST API:**
```http
GET http://localhost:3000/loan/simulations/1
```

**GraphQL (con transformaciones):**
```graphql
query ComparacionRESTvsGraphQL {
  loanSimulationWithAnalysis(id: 1) {
    # Datos originales de REST
    montoSolicitado
    totalIntereses
    
    # Datos TRANSFORMADOS por GraphQL
    costoFinancieroTotal
    porcentajeCostoFinanciero
  }
}
```

---

## 🧮 Validar Cálculos

### Relación Deuda/Ingreso

```graphql
query ValidarDTI {
  loanRequestWithDocuments(id: 1) {
    montoSolicitado
    plazoMeses
    ingresoMensual
    
    # Este campo es CALCULADO por GraphQL
    # Fórmula: (pagoMensual / ingresoMensual) * 100
    relacionDeudaIngreso
  }
}
```

### Capacidad de Préstamo

```graphql
query ValidarCapacidad {
  loanApprovalInsights(ingresoMensual: 5000) {
    # Fórmula: ingresoMensual * 0.35 * 12 * 5
    # = 5000 * 0.35 * 12 * 5 = $105,000
    capacidadPrestamoMaxima
  }
}
```

---

## 🔍 Introspección del Schema

### Ver todos los tipos disponibles

```graphql
query IntrospectSchema {
  __schema {
    types {
      name
      kind
      description
    }
  }
}
```

### Ver queries disponibles

```graphql
query VerQueries {
  __schema {
    queryType {
      fields {
        name
        description
        args {
          name
          type {
            name
            kind
          }
        }
      }
    }
  }
}
```

---

## ⚡ Variables en Queries

### Usando variables

```graphql
query SimulacionConVariable($simulacionId: Int!) {
  loanSimulationWithAnalysis(id: $simulacionId) {
    id
    montoSolicitado
    pagoMensual
    costoFinancieroTotal
  }
}
```

**Variables JSON:**
```json
{
  "simulacionId": 1
}
```

---

## 🚨 Manejo de Errores

### Query con ID inexistente

```graphql
query SimulacionInexistente {
  loanSimulationWithAnalysis(id: 9999) {
    id
    montoSolicitado
  }
}
```

**Respuesta esperada:**
```json
{
  "errors": [
    {
      "message": "Error al obtener simulación",
      "extensions": {
        "code": "INTERNAL_SERVER_ERROR"
      }
    }
  ],
  "data": null
}
```

---

## 📝 Notas Importantes

### ✅ Ventajas de GraphQL sobre REST

1. **Datos Transformados:** GraphQL agrega campos calculados que no existen en REST
2. **Single Request:** Una query puede combinar múltiples endpoints REST
3. **Selective Fetching:** El cliente solicita solo los campos que necesita
4. **Typed Schema:** Validación automática de tipos

### 🔒 Restricciones

- **NO acceso directo a DB:** GraphQL consume REST API vía HTTP
- **Dependencia REST:** Si REST está caído, GraphQL también falla
- **Sin mutaciones:** Solo queries implementadas (no mutations)

### 🎨 Transformaciones Aplicadas

| Campo Original (REST) | Campo Transformado (GraphQL) | Cálculo |
|----------------------|----------------------------|---------|
| `totalIntereses` | `costoFinancieroTotal` | Mismo valor |
| - | `porcentajeCostoFinanciero` | `(totalIntereses / montoSolicitado) * 100` |
| - | `relacionDeudaIngreso` | `(pagoMensual / ingresoMensual) * 100` |
| `estado` (documento) | `estadoValidacion` | Mapeo: aprobado → VALIDADO |
| - | `documentacionCompleta` | `documentosPendientes === 0 && docs.length > 0` |
| - | `capacidadPrestamoMaxima` | `ingresoMensual * 0.35 * 12 * 5` |

---

## 🧪 Flujo de Prueba Recomendado

1. **Crear datos en REST API** (si no existen):
   ```http
   POST http://localhost:3000/loan/simulations
   Content-Type: application/json

   {
     "montoSolicitado": 50000,
     "tasaInteresAnual": 12,
     "plazoMeses": 36
   }
   ```

2. **Consultar vía GraphQL:**
   ```graphql
   query {
     loanSimulationWithAnalysis(id: 1) {
       costoFinancieroTotal
       porcentajeCostoFinanciero
     }
   }
   ```

3. **Verificar transformación:** Comparar datos REST vs GraphQL

4. **Probar insights:** Usar diferentes valores de `ingresoMensual`

5. **Validar estadísticas:** Crear múltiples solicitudes y verificar agregaciones

---

## 🌐 Acceso a Apollo Studio

1. Abrir navegador en: `http://localhost:3000/graphql`
2. Apollo Studio se carga automáticamente
3. Copiar y pegar las queries de arriba
4. Ver documentación autogenerada en el panel derecho
5. Explorar schema con autocompletado

---

## ✅ Checklist de Validación

- [ ] Query 1: `loanSimulationWithAnalysis` devuelve datos con campos transformados
- [ ] Query 2: `loanRequestWithDocuments` calcula DTI correctamente
- [ ] Query 3: `loanApprovalInsights` genera recomendaciones según ingreso
- [ ] Campos transformados NO existen en REST API original
- [ ] Errores HTTP se propagan correctamente a GraphQL
- [ ] Introspección del schema funciona
- [ ] Variables en queries funcionan
- [ ] Múltiples queries en una request funcionan

---

**🎉 ¡GraphQL está listo para usar!**
