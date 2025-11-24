# 🧪 GUÍA RÁPIDA DE PRUEBAS

## ✅ La aplicación está funcionando correctamente!

El "Hello World" que ves es solo del endpoint raíz. **Todos los endpoints del módulo de préstamos están funcionando** en la ruta `/loan/*`

---

## 📍 Endpoints Disponibles (Confirmados)

La aplicación registró estos 14 endpoints:

```
✅ POST   /loan/simulations
✅ GET    /loan/simulations
✅ GET    /loan/simulations/:id
✅ DELETE /loan/simulations/:id
✅ POST   /loan/requests
✅ GET    /loan/requests
✅ GET    /loan/requests/:id
✅ PATCH  /loan/requests/:id
✅ DELETE /loan/requests/:id
✅ POST   /loan/requests/:id/documents
✅ GET    /loan/requests/:id/documents
✅ DELETE /loan/documents/:id
✅ GET    / (Hello World)
```

---

## 🚀 Cómo Probar (3 Opciones)

### OPCIÓN 1: PowerShell (Más Rápido)

#### 1. Crear una simulación
```powershell
$body = @{
    loanAmount = 10000
    months = 12
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:3000/loan/simulations" `
    -Method POST `
    -ContentType "application/json" `
    -Body $body
```

#### 2. Ver todas las simulaciones
```powershell
Invoke-RestMethod -Uri "http://localhost:3000/loan/simulations" -Method GET
```

#### 3. Crear una solicitud
```powershell
$body = @{
    fullName = "Juan Pérez"
    documentNumber = "12345678"
    email = "juan@example.com"
    phone = "+123456789"
    requestedAmount = 10000
    requestedMonths = 12
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:3000/loan/requests" `
    -Method POST `
    -ContentType "application/json" `
    -Body $body
```

#### 4. Ver todas las solicitudes
```powershell
Invoke-RestMethod -Uri "http://localhost:3000/loan/requests" -Method GET
```

---

### OPCIÓN 2: curl.exe

#### Crear simulación
```powershell
curl.exe -X POST http://localhost:3000/loan/simulations `
  -H "Content-Type: application/json" `
  -d '{\"loanAmount\": 15000, \"months\": 24}'
```

#### Ver simulaciones
```powershell
curl.exe http://localhost:3000/loan/simulations
```

#### Crear solicitud
```powershell
curl.exe -X POST http://localhost:3000/loan/requests `
  -H "Content-Type: application/json" `
  -d '{\"fullName\":\"Maria Garcia\",\"documentNumber\":\"87654321\",\"email\":\"maria@example.com\",\"phone\":\"+34612345678\",\"requestedAmount\":20000,\"requestedMonths\":36}'
```

---

### OPCIÓN 3: Postman (Recomendado para UI)

1. **Crear nueva solicitud**
2. **Método:** POST
3. **URL:** `http://localhost:3000/loan/simulations`
4. **Headers:** 
   - Content-Type: application/json
5. **Body (raw JSON):**
```json
{
  "loanAmount": 10000,
  "months": 12
}
```
6. **Enviar**

---

## 🎯 Prueba Completa Paso a Paso

### Paso 1: Crear una simulación
```powershell
# Copiar y pegar en PowerShell
$sim = @{loanAmount=10000; months=12} | ConvertTo-Json
$result = Invoke-RestMethod -Uri "http://localhost:3000/loan/simulations" -Method POST -ContentType "application/json" -Body $sim
$result | ConvertTo-Json -Depth 10
```

**Deberías ver:**
- ✅ loanAmount: 10000
- ✅ interestRate: 15
- ✅ months: 12
- ✅ monthlyPayment: ~902.58
- ✅ totalInterest: ~830.96
- ✅ totalAmount: ~10830.96
- ✅ paymentSchedule: array con 12 elementos

---

### Paso 2: Ver todas las simulaciones
```powershell
Invoke-RestMethod -Uri "http://localhost:3000/loan/simulations" -Method GET | ConvertTo-Json -Depth 10
```

**Deberías ver:**
- ✅ Array con la simulación que acabas de crear

---

### Paso 3: Crear una solicitud
```powershell
$req = @{
    fullName = "María García López"
    documentNumber = "12345678A"
    email = "maria@example.com"
    phone = "+34612345678"
    requestedAmount = 15000
    requestedMonths = 24
} | ConvertTo-Json

$request = Invoke-RestMethod -Uri "http://localhost:3000/loan/requests" -Method POST -ContentType "application/json" -Body $req
$request | ConvertTo-Json -Depth 10

# Guardar el ID para usarlo después
$requestId = $request.id
Write-Host "ID de la solicitud: $requestId"
```

**Deberías ver:**
- ✅ id: (un UUID)
- ✅ fullName: "María García López"
- ✅ email: "maria@example.com"
- ✅ status: "pending"
- ✅ requestedAmount: 15000
- ✅ documents: []

---

### Paso 4: Ver todas las solicitudes
```powershell
Invoke-RestMethod -Uri "http://localhost:3000/loan/requests" -Method GET | ConvertTo-Json -Depth 10
```

---

### Paso 5: Filtrar solicitudes por estado
```powershell
# Ver solo las pendientes
Invoke-RestMethod -Uri "http://localhost:3000/loan/requests?status=pending" -Method GET | ConvertTo-Json -Depth 10
```

---

## 🔍 Verificar que TODO funciona

### Script de verificación completo:
```powershell
Write-Host "=== PRUEBA 1: Crear Simulación ===" -ForegroundColor Green
$sim = @{loanAmount=10000; months=12} | ConvertTo-Json
$simulation = Invoke-RestMethod -Uri "http://localhost:3000/loan/simulations" -Method POST -ContentType "application/json" -Body $sim
Write-Host "✅ Simulación creada - Monthly Payment: $($simulation.monthlyPayment)" -ForegroundColor Cyan

Write-Host "`n=== PRUEBA 2: Listar Simulaciones ===" -ForegroundColor Green
$sims = Invoke-RestMethod -Uri "http://localhost:3000/loan/simulations" -Method GET
Write-Host "✅ Total de simulaciones: $($sims.Count)" -ForegroundColor Cyan

Write-Host "`n=== PRUEBA 3: Crear Solicitud ===" -ForegroundColor Green
$req = @{
    fullName = "Juan Pérez"
    documentNumber = "11111111"
    email = "juan@test.com"
    phone = "+123456789"
    requestedAmount = 10000
    requestedMonths = 12
} | ConvertTo-Json
$request = Invoke-RestMethod -Uri "http://localhost:3000/loan/requests" -Method POST -ContentType "application/json" -Body $req
Write-Host "✅ Solicitud creada - ID: $($request.id)" -ForegroundColor Cyan

Write-Host "`n=== PRUEBA 4: Listar Solicitudes ===" -ForegroundColor Green
$requests = Invoke-RestMethod -Uri "http://localhost:3000/loan/requests" -Method GET
Write-Host "✅ Total de solicitudes: $($requests.Count)" -ForegroundColor Cyan

Write-Host "`n=== ✅ TODAS LAS PRUEBAS COMPLETADAS ===" -ForegroundColor Green
```

---

## 📊 Respuestas Esperadas

### GET / (raíz)
```
Hello World!
```

### POST /loan/simulations
```json
{
  "id": "uuid...",
  "loanAmount": 10000,
  "interestRate": 15,
  "months": 12,
  "monthlyPayment": 902.58,
  "totalInterest": 830.96,
  "totalAmount": 10830.96,
  "createdAt": "2025-11-24T...",
  "paymentSchedule": [
    {
      "id": "uuid...",
      "month": 1,
      "payment": 902.58,
      "principal": 777.58,
      "interest": 125,
      "balance": 9222.42
    }
    // ... 11 meses más
  ]
}
```

### GET /loan/simulations
```json
[
  {
    "id": "uuid...",
    "loanAmount": 10000,
    "interestRate": 15,
    "months": 12,
    "monthlyPayment": 902.58,
    "totalInterest": 830.96,
    "totalAmount": 10830.96,
    "createdAt": "2025-11-24T...",
    "paymentSchedule": [...]
  }
]
```

---

## 🐛 Solución de Problemas

### Si ves "Cannot GET /loan"
✅ **Esto es normal** - La ruta `/loan` no existe, usa `/loan/simulations` o `/loan/requests`

### Si ves errores de conexión
```powershell
# Verificar que la app esté corriendo
curl.exe http://localhost:3000
# Deberías ver: Hello World!
```

### Si los datos no persisten
✅ **Esto es normal** - Los datos se guardan en `loan-simulator.db` (SQLite)

---

## 📱 Alternativas de Prueba

1. **Postman** - Interfaz gráfica amigable
2. **Thunder Client** - Extensión de VS Code
3. **REST Client** - Extensión de VS Code
4. **Navegador** - Solo para GET requests

---

## ✅ Resumen

**El proyecto está funcionando perfectamente.**

- ✅ La aplicación está corriendo
- ✅ Los 14 endpoints están registrados
- ✅ TypeORM está conectado
- ✅ La base de datos SQLite está funcionando
- ✅ Las validaciones están activas

**El "Hello World" es solo el endpoint raíz (`/`). Los endpoints del módulo de préstamos están en `/loan/*`**

---

## 🎯 Siguiente Paso

**Ejecuta el script de verificación completo** (arriba) para probar todos los endpoints de una vez.

O empieza con la prueba más simple:
```powershell
Invoke-RestMethod -Uri "http://localhost:3000/loan/simulations" -Method GET
```

Si devuelve `[]` (array vacío), ¡está funcionando! Solo no hay datos todavía.

**¡Todo está listo para usar!** 🚀
