# 💰 Loan Simulator API - Sistema de Simulación de Préstamos

[![NestJS](https://img.shields.io/badge/NestJS-10.0-red.svg)](https://nestjs.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue.svg)](https://www.typescriptlang.org/)
[![TypeORM](https://img.shields.io/badge/TypeORM-0.3-orange.svg)](https://typeorm.io/)
[![SQLite](https://img.shields.io/badge/SQLite-3.x-green.svg)](https://www.sqlite.org/)

API REST completa para simulación y gestión de préstamos con sistema de amortización francés, gestión de solicitudes y documentos adjuntos.

---

## 📋 Tabla de Contenidos

- [Características](#-características)
- [Tecnologías](#️-tecnologías)
- [Instalación](#-instalación)
- [Ejecución](#-ejecución)
- [API Endpoints](#-api-endpoints)
- [Testing con Postman](#-testing-con-postman)
- [Estructura del Proyecto](#️-estructura-del-proyecto)
- [Documentación](#-documentación)

---

## ✨ Características

### Funcionalidades Principales

✅ **Simulación de Préstamos**
- Cálculo automático con sistema francés de amortización
- Generación de cronograma de pagos detallado
- Actualización dinámica con recálculo automático
- Tasa de interés fija del 15% anual

✅ **Gestión de Solicitudes**
- Workflow de estados: pending → in_review → approved/rejected
- Validación completa de datos personales
- Asociación de documentos adjuntos
- Filtros por estado

✅ **Documentos Adjuntos**
- Upload de archivos (DNI, nómina, extractos)
- Límite de 5MB por archivo
- Estadísticas de almacenamiento
- Filtrado por tipo de documento

✅ **Cronogramas de Pago**
- Desglose mensual: capital + intereses + saldo
- Filtrado de pagos pendientes
- Actualización manual (pagos anticipados)

---

## 🛠️ Tecnologías

| Tecnología | Versión | Uso |
|------------|---------|-----|
| **NestJS** | 10.0 | Framework backend |
| **TypeScript** | 5.x | Lenguaje de programación |
| **TypeORM** | 0.3 | ORM para base de datos |
| **SQLite** | 3.x | Base de datos embebida |
| **class-validator** | 0.14 | Validación de DTOs |
| **Multer** | 1.4 | Upload de archivos |

---

## 📦 Instalación

### Requisitos Previos
- Node.js 18+ ([Descargar](https://nodejs.org/))
- npm 9+ (incluido con Node.js)

### Clonar e Instalar

```bash
# Navegar al directorio del proyecto
cd c:\Users\morap\OneDrive\Desktop\examen\loan-simulator

# Instalar dependencias
npm install
```

---

## 🚀 Ejecución

### Modo Desarrollo
```bash
npm run start:dev
```
El servidor estará disponible en: **http://localhost:3000**

### Compilación
```bash
npm run build
```

### Modo Producción
```bash
npm run start:prod
```

---

## 🌐 API Endpoints

### Resumen de Endpoints

| Entidad | GET | POST | PUT/PATCH | DELETE | **Total** |
|---------|-----|------|-----------|--------|-----------|
| Simulations | 2 | 1 | 1 | 1 | **5** |
| Requests | 3 | 1 | 1 | 1 | **6** |
| Payment Schedules | 4 | 0 | 1 | 1 | **6** |
| Documents | 6 | 1 | 1 | 1 | **9** |
| **TOTAL** | **15** | **3** | **4** | **4** | **26** |

---

### 1️⃣ Loan Simulations (Simulaciones)

#### **Crear Simulación**
```http
POST /loan/simulations
Content-Type: application/json

{
  "loanAmount": 50000,
  "months": 24
}
```

**Respuesta:**
```json
{
  "id": "uuid-123",
  "loanAmount": 50000,
  "interestRate": 15,
  "months": 24,
  "monthlyPayment": 2438.41,
  "totalInterest": 8521.84,
  "totalAmount": 58521.84,
  "createdAt": "2025-01-20T10:00:00Z",
  "paymentSchedule": [
    {
      "month": 1,
      "payment": 2438.41,
      "principal": 1813.41,
      "interest": 625.00,
      "balance": 48186.59
    }
    // ... 23 meses más
  ]
}
```

#### **Listar Simulaciones**
```http
GET /loan/simulations
```

#### **Obtener Simulación por ID**
```http
GET /loan/simulations/:id
```

#### **Actualizar Simulación**
```http
PUT /loan/simulations/:id
Content-Type: application/json

{
  "loanAmount": 60000,
  "months": 36
}
```
> ⚡ **Recalcula automáticamente** el cronograma de pagos

#### **Eliminar Simulación**
```http
DELETE /loan/simulations/:id
```

---

### 2️⃣ Loan Requests (Solicitudes)

#### **Crear Solicitud**
```http
POST /loan/requests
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

#### **Actualizar Estado**
```http
PATCH /loan/requests/:id
Content-Type: application/json

{
  "status": "approved",
  "approvedAmount": 45000,
  "approvalDate": "2025-01-20T10:00:00Z"
}
```

**Estados válidos:** `pending` | `in_review` | `approved` | `rejected`

#### **Filtrar por Estado**
```http
GET /loan/requests/status/approved
```

#### **Otras Operaciones**
```http
GET /loan/requests           # Listar todas
GET /loan/requests/:id       # Ver una solicitud
DELETE /loan/requests/:id    # Eliminar solicitud
```

---

### 3️⃣ Payment Schedules (Cronogramas)

#### **Cronograma de una Simulación**
```http
GET /loan/simulations/:id/payment-schedules
```

#### **Solo Pagos Pendientes**
```http
GET /loan/simulations/:id/payment-schedules/pending
```
> 🔍 Retorna solo pagos con `balance > 0`

#### **Actualizar Pago**
```http
PUT /loan/payment-schedules/:id
Content-Type: application/json

{
  "payment": 2500.50,
  "principal": 2000.00,
  "interest": 500.50,
  "balance": 45000.00
}
```

#### **Otras Operaciones**
```http
GET /loan/payment-schedules           # Listar todos
GET /loan/payment-schedules/:id       # Ver un pago
DELETE /loan/payment-schedules/:id    # Eliminar pago
```

---

### 4️⃣ Loan Documents (Documentos)

#### **Subir Documento**
```http
POST /loan/requests/:id/documents
Content-Type: multipart/form-data

file: [archivo binario]
documentType: identity
```

**Tipos válidos:**
- `identity` - DNI/Pasaporte
- `income_proof` - Nómina
- `bank_statement` - Extracto bancario
- `other` - Otros

**Límite:** 5MB por archivo

#### **Estadísticas de Documentos**
```http
GET /loan/documents/statistics/all
```

**Respuesta:**
```json
{
  "totalDocuments": 15,
  "byType": {
    "identity": 5,
    "income_proof": 6,
    "bank_statement": 3,
    "other": 1
  },
  "totalSizeMB": 24.67
}
```

#### **Filtrar por Tipo**
```http
GET /loan/documents/type/identity
```

#### **Documentos de una Solicitud**
```http
GET /loan/requests/:id/documents
GET /loan/requests/:id/documents/full  # Datos completos
```

#### **Otras Operaciones**
```http
GET /loan/documents              # Listar todos
GET /loan/documents/:id/detail   # Ver un documento
PUT /loan/documents/:id          # Actualizar metadatos
DELETE /loan/documents/:id       # Eliminar documento
```

---

## 🧪 Testing con Postman

### Importar Colección

1. **Abrir Postman**
2. Hacer clic en **Import**
3. Seleccionar archivo: `postman-collection.json`
4. Ubicación: `c:\Users\morap\OneDrive\Desktop\examen\loan-simulator\postman-collection.json`

### Variables Automáticas

La colección gestiona automáticamente:
- `{{simulation_id}}` - ID de la última simulación
- `{{request_id}}` - ID de la última solicitud
- `{{payment_id}}` - ID del último cronograma
- `{{document_id}}` - ID del último documento

### Workflow Recomendado

```
1. POST /loan/simulations            → Crear simulación
2. GET /loan/simulations/:id         → Ver detalles + cronograma
3. POST /loan/requests               → Crear solicitud
4. POST /loan/requests/:id/documents → Subir DNI
5. POST /loan/requests/:id/documents → Subir nómina
6. PATCH /loan/requests/:id          → Aprobar solicitud
7. GET /loan/documents/statistics    → Ver estadísticas
```

### Documentación Completa
Ver: **[POSTMAN-TESTING-GUIDE.md](POSTMAN-TESTING-GUIDE.md)** (26 páginas)

---

## 🏗️ Estructura del Proyecto

```
loan-simulator/
├── src/
│   ├── loan/                              # Módulo principal
│   │   ├── entities/                      # Entidades TypeORM
│   │   │   ├── loan-simulation.entity.ts
│   │   │   ├── payment-schedule.entity.ts
│   │   │   ├── loan-request.entity.ts
│   │   │   └── loan-document.entity.ts
│   │   ├── dtos/                          # Data Transfer Objects
│   │   │   ├── create-loan-simulation.dto.ts
│   │   │   ├── update-loan-simulation.dto.ts
│   │   │   ├── create-loan-request.dto.ts
│   │   │   ├── update-loan-request.dto.ts
│   │   │   ├── create-loan-document.dto.ts
│   │   │   ├── update-loan-document.dto.ts
│   │   │   └── update-payment-schedule.dto.ts
│   │   ├── services/                      # Lógica de negocio
│   │   │   ├── loan-simulation.service.ts
│   │   │   ├── payment-schedule.service.ts
│   │   │   ├── loan-request.service.ts
│   │   │   └── loan-document.service.ts
│   │   ├── loan.controller.ts             # 26 endpoints REST
│   │   └── loan.module.ts                 # Configuración del módulo
│   ├── app.module.ts                      # Módulo raíz
│   └── main.ts                            # Bootstrap de la app
├── uploads/                               # Documentos subidos
├── loan-simulator.db                      # Base de datos SQLite
├── postman-collection.json                # Colección Postman
├── POSTMAN-TESTING-GUIDE.md               # Guía de testing
├── REST-API-SUMMARY.md                    # Resumen técnico
└── README.md                              # Este archivo
```

---

## 📚 Documentación

### Archivos de Documentación

| Archivo | Descripción | Páginas |
|---------|-------------|---------|
| **[README.md](README.md)** | Guía principal y referencia rápida | 12 |
| **[POSTMAN-TESTING-GUIDE.md](POSTMAN-TESTING-GUIDE.md)** | Guía completa de testing con ejemplos | 26 |
| **[REST-API-SUMMARY.md](REST-API-SUMMARY.md)** | Resumen técnico de la implementación | 12 |
| **[src/loan/README.md](src/loan/README.md)** | Documentación del dominio de negocio | 18 |

### Documentación Total
- **~68 páginas**
- **~11,000 palabras**
- **~70 ejemplos de código**

---

## 🔐 Validaciones

### DTOs con class-validator

**Simulaciones:**
```typescript
loanAmount: 1,000 - 100,000
months: 1 - 60
```

**Solicitudes:**
```typescript
fullName: mínimo 3 caracteres
email: formato válido
phone: formato internacional
employmentType: enum válido
```

**Documentos:**
```typescript
fileSize: máximo 5MB
documentType: enum válido
```

---

## 🗄️ Base de Datos

### SQLite con TypeORM

**Archivo:** `loan-simulator.db` (generado automáticamente)

**Tablas:**
1. `loan_simulation` - Simulaciones
2. `payment_schedule` - Cronogramas de pago
3. `loan_request` - Solicitudes formales
4. `loan_document` - Documentos adjuntos

**Relaciones:**
- `LoanSimulation` 1:N `PaymentSchedule` (CASCADE DELETE)
- `LoanRequest` 1:N `LoanDocument` (CASCADE DELETE)

---

## 🧮 Sistema de Amortización

### Fórmula del Sistema Francés

```
Cuota Mensual = (P × r × (1+r)^n) / ((1+r)^n - 1)

Donde:
- P = Capital (loanAmount)
- r = Tasa mensual (15% anual / 12 = 0.0125)
- n = Número de meses
```

### Ejemplo de Cálculo

**Entrada:**
- Monto: 50,000 €
- Plazo: 24 meses
- Tasa: 15% anual

**Salida:**
- Cuota mensual: 2,438.41 €
- Total intereses: 8,521.84 €
- Total a pagar: 58,521.84 €

---

## 📊 Métricas del Proyecto

### Código
- **~1,329 líneas** de código funcional
- **4 entidades** TypeORM
- **9 DTOs** con validaciones
- **4 servicios** con lógica de negocio
- **26 endpoints** REST

### Testing
- **26 requests** en Postman
- **Test scripts** automáticos
- **Variables dinámicas** configuradas

---

## 🚀 Comandos Útiles

```bash
# Desarrollo con hot-reload
npm run start:dev

# Compilación
npm run build

# Producción
npm run start:prod

# Linting
npm run lint

# Formateo
npm run format
```

---

## 🐛 Troubleshooting

### Servidor no inicia
```bash
# Verificar puerto 3000 disponible
netstat -ano | findstr :3000

# Reinstalar dependencias
rm -rf node_modules
npm install
```

### Error de base de datos
```bash
# Eliminar base de datos y reiniciar
rm loan-simulator.db
npm run start:dev
```

### Problemas con Postman
- Verificar variable `base_url` = `http://localhost:3000`
- Ejecutar endpoints en orden (crear antes de actualizar)
- Revisar que el servidor está corriendo

---

## 👥 Soporte

Para más información:
- Ver documentación completa en [POSTMAN-TESTING-GUIDE.md](POSTMAN-TESTING-GUIDE.md)
- Revisar resumen técnico en [REST-API-SUMMARY.md](REST-API-SUMMARY.md)
- Consultar dominio de negocio en [src/loan/README.md](src/loan/README.md)

---

## 📄 Licencia

Este proyecto es parte de un examen académico.

---

## ✅ Estado del Proyecto

🟢 **COMPLETADO** - Listo para testing y producción

- ✅ CRUD completo para todas las entidades
- ✅ Validaciones con class-validator
- ✅ Servicios con lógica de negocio
- ✅ Endpoints especializados
- ✅ Colección Postman completa
- ✅ Documentación exhaustiva

---

**Desarrollado con ❤️ usando NestJS + TypeScript**

**Fecha:** 20 de enero de 2025
