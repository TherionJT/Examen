# 📬 Guía Completa de Testing con Postman

## 📋 Índice
1. [Importar Colección](#1-importar-colección)
2. [Configuración de Variables](#2-configuración-de-variables)
3. [Flujo de Testing Completo](#3-flujo-de-testing-completo)
4. [Endpoints por Entidad](#4-endpoints-por-entidad)
5. [Casos de Prueba Específicos](#5-casos-de-prueba-específicos)
6. [Manejo de Errores](#6-manejo-de-errores)

---

## 1. Importar Colección

### Paso 1: Abrir Postman
- Inicia la aplicación Postman en tu equipo

### Paso 2: Importar el archivo JSON
1. Haz clic en el botón **"Import"** (esquina superior izquierda)
2. Selecciona la pestaña **"File"**
3. Arrastra el archivo `postman-collection.json` o haz clic en **"Select Files"**
4. Ubicación del archivo: `c:\Users\morap\OneDrive\Desktop\examen\loan-simulator\postman-collection.json`
5. Confirma la importación

### Paso 3: Verificar la colección
- En el panel izquierdo verás la colección: **"Loan Simulator API - Complete CRUD"**
- Contiene 4 carpetas:
  - 1. Loan Simulations
  - 2. Loan Requests
  - 3. Payment Schedules
  - 4. Loan Documents

---

## 2. Configuración de Variables

### Variables de Colección
La colección incluye variables automáticas que se actualizan durante el testing:

| Variable | Descripción | Valor Inicial |
|----------|-------------|---------------|
| `base_url` | URL base del servidor | `http://localhost:3000` |
| `simulation_id` | ID de la última simulación creada | *(se asigna automáticamente)* |
| `request_id` | ID de la última solicitud creada | *(se asigna automáticamente)* |
| `payment_id` | ID del último cronograma de pago | *(se asigna automáticamente)* |
| `document_id` | ID del último documento subido | *(se asigna automáticamente)* |

### Ver/Editar Variables
1. Haz clic derecho en la colección
2. Selecciona **"Edit"**
3. Ve a la pestaña **"Variables"**
4. Modifica `base_url` si tu servidor corre en otro puerto

---

## 3. Flujo de Testing Completo

### 🚀 Workflow Recomendado

#### **Fase 1: Crear Simulación**
```
1. POST /loan/simulations → Crear simulación
   - Automáticamente guarda el ID en {{simulation_id}}
   
2. GET /loan/simulations → Ver todas las simulaciones
   
3. GET /loan/simulations/{{simulation_id}} → Ver detalles con cronograma
```

#### **Fase 2: Crear Solicitud de Préstamo**
```
4. POST /loan/requests → Crear solicitud formal
   - Automáticamente guarda el ID en {{request_id}}
   
5. GET /loan/requests → Ver todas las solicitudes
   
6. GET /loan/requests/{{request_id}} → Ver detalles de la solicitud
```

#### **Fase 3: Subir Documentos**
```
7. POST /loan/requests/{{request_id}}/documents → Subir documento
   - Adjunta un archivo (DNI, nómina, etc.)
   - Automáticamente guarda el ID en {{document_id}}
   
8. GET /loan/requests/{{request_id}}/documents → Ver documentos de la solicitud
```

#### **Fase 4: Gestionar Cronograma de Pagos**
```
9. GET /loan/simulations/{{simulation_id}}/payment-schedules → Ver cronograma completo
   - Automáticamente guarda el primer payment_id
   
10. GET /loan/payment-schedules/{{payment_id}} → Ver detalle de un pago
    
11. PUT /loan/payment-schedules/{{payment_id}} → Actualizar pago (ej: pago anticipado)
```

#### **Fase 5: Aprobar Solicitud**
```
12. PATCH /loan/requests/{{request_id}} → Cambiar estado a "approved"
    Body: {"status": "approved", "approvedAmount": 45000}
    
13. GET /loan/requests/status/approved → Ver solicitudes aprobadas
```

#### **Fase 6: Consultas Especializadas**
```
14. GET /loan/simulations/{{simulation_id}}/payment-schedules/pending → Pagos pendientes

15. GET /loan/documents/statistics/all → Estadísticas de documentos

16. GET /loan/documents/type/identity → Documentos de identidad
```

---

## 4. Endpoints por Entidad

### 📊 **1. LOAN SIMULATIONS (Simulaciones)**

| Método | Endpoint | Descripción | Body Ejemplo |
|--------|----------|-------------|--------------|
| **POST** | `/loan/simulations` | Crear simulación | `{"loanAmount": 50000, "months": 24}` |
| **GET** | `/loan/simulations` | Listar todas | - |
| **GET** | `/loan/simulations/:id` | Ver una simulación | - |
| **PUT** | `/loan/simulations/:id` | Actualizar simulación | `{"loanAmount": 60000, "months": 36}` |
| **DELETE** | `/loan/simulations/:id` | Eliminar simulación | - |

**Validaciones:**
- `loanAmount`: número entre 1,000 y 100,000
- `months`: número entre 1 y 60

---

### 📝 **2. LOAN REQUESTS (Solicitudes)**

| Método | Endpoint | Descripción | Body Ejemplo |
|--------|----------|-------------|--------------|
| **POST** | `/loan/requests` | Crear solicitud | Ver ejemplo completo abajo |
| **GET** | `/loan/requests` | Listar todas | - |
| **GET** | `/loan/requests/:id` | Ver una solicitud | - |
| **PATCH** | `/loan/requests/:id` | Actualizar estado | `{"status": "approved"}` |
| **DELETE** | `/loan/requests/:id` | Eliminar solicitud | - |
| **GET** | `/loan/requests/status/:status` | Filtrar por estado | - |

**Body completo para POST:**
```json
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

**Estados válidos:**
- `pending` (inicial)
- `in_review`
- `approved`
- `rejected`

---

### 💰 **3. PAYMENT SCHEDULES (Cronogramas de Pago)**

| Método | Endpoint | Descripción | Body Ejemplo |
|--------|----------|-------------|--------------|
| **GET** | `/loan/payment-schedules` | Listar todos | - |
| **GET** | `/loan/payment-schedules/:id` | Ver un pago | - |
| **PUT** | `/loan/payment-schedules/:id` | Actualizar pago | Ver ejemplo abajo |
| **DELETE** | `/loan/payment-schedules/:id` | Eliminar pago | - |
| **GET** | `/loan/simulations/:id/payment-schedules` | Pagos de una simulación | - |
| **GET** | `/loan/simulations/:id/payment-schedules/pending` | Solo pagos pendientes | - |

**Body para PUT:**
```json
{
  "payment": 2500.50,
  "principal": 2000.00,
  "interest": 500.50,
  "balance": 45000.00
}
```

---

### 📎 **4. LOAN DOCUMENTS (Documentos)**

| Método | Endpoint | Descripción | Body/Form |
|--------|----------|-------------|-----------|
| **POST** | `/loan/requests/:id/documents` | Subir documento | **form-data** con `file` y `documentType` |
| **GET** | `/loan/documents` | Listar todos | - |
| **GET** | `/loan/documents/:id/detail` | Ver un documento | - |
| **PUT** | `/loan/documents/:id` | Actualizar metadatos | `{"originalName": "DNI.pdf"}` |
| **DELETE** | `/loan/documents/:id` | Eliminar documento | - |
| **GET** | `/loan/documents/type/:type` | Filtrar por tipo | - |
| **GET** | `/loan/requests/:id/documents` | Docs de solicitud | - |
| **GET** | `/loan/documents/statistics/all` | Estadísticas | - |

**Tipos de documento válidos:**
- `identity` (DNI, pasaporte)
- `income_proof` (nómina)
- `bank_statement` (extracto bancario)
- `other`

---

## 5. Casos de Prueba Específicos

### ✅ **Caso 1: Flujo Completo de Aprobación**

**Objetivo:** Simular, solicitar, documentar y aprobar un préstamo

1. **Crear simulación inicial**
   ```
   POST /loan/simulations
   Body: {"loanAmount": 30000, "months": 12}
   ```

2. **Crear solicitud basada en la simulación**
   ```
   POST /loan/requests
   Body: {datos personales completos}
   ```

3. **Subir documentos requeridos**
   ```
   POST /loan/requests/{{request_id}}/documents
   Form-data: file=DNI.pdf, documentType=identity
   
   POST /loan/requests/{{request_id}}/documents
   Form-data: file=nomina.pdf, documentType=income_proof
   ```

4. **Revisar cronograma de pagos**
   ```
   GET /loan/simulations/{{simulation_id}}/payment-schedules
   ```

5. **Aprobar la solicitud**
   ```
   PATCH /loan/requests/{{request_id}}
   Body: {
     "status": "approved",
     "approvedAmount": 30000,
     "approvalDate": "2025-01-20T10:00:00Z"
   }
   ```

---

### ✅ **Caso 2: Actualizar Simulación (Recálculo)**

**Objetivo:** Cambiar monto/plazo y verificar recálculo automático

1. **Crear simulación inicial**
   ```
   POST /loan/simulations
   Body: {"loanAmount": 50000, "months": 24}
   Respuesta: monthlyPayment = 2438.41 (ejemplo)
   ```

2. **Actualizar a mayor plazo**
   ```
   PUT /loan/simulations/{{simulation_id}}
   Body: {"loanAmount": 50000, "months": 48}
   Verificar: monthlyPayment ahora menor (ej: 1387.15)
   ```

3. **Verificar cronograma actualizado**
   ```
   GET /loan/simulations/{{simulation_id}}/payment-schedules
   Verificar: ahora hay 48 pagos en lugar de 24
   ```

---

### ✅ **Caso 3: Estadísticas de Documentos**

**Objetivo:** Obtener métricas del sistema

1. **Subir varios documentos**
   ```
   POST /loan/requests/{{request_id}}/documents × 3
   - DNI (identity)
   - Nómina (income_proof)
   - Extracto (bank_statement)
   ```

2. **Consultar estadísticas**
   ```
   GET /loan/documents/statistics/all
   
   Respuesta esperada:
   {
     "totalDocuments": 3,
     "byType": {
       "identity": 1,
       "income_proof": 1,
       "bank_statement": 1
     },
     "totalSizeMB": 2.45
   }
   ```

---

### ✅ **Caso 4: Filtrar Pagos Pendientes**

**Objetivo:** Identificar cuotas no pagadas

1. **Obtener cronograma completo**
   ```
   GET /loan/simulations/{{simulation_id}}/payment-schedules
   ```

2. **Simular pagos (actualizar balances)**
   ```
   PUT /loan/payment-schedules/{{payment_id_mes_1}}
   Body: {"balance": 0}  // Marca mes 1 como pagado
   
   PUT /loan/payment-schedules/{{payment_id_mes_2}}
   Body: {"balance": 0}  // Marca mes 2 como pagado
   ```

3. **Consultar solo pendientes**
   ```
   GET /loan/simulations/{{simulation_id}}/payment-schedules/pending
   Respuesta: Solo meses 3-24 con balance > 0
   ```

---

## 6. Manejo de Errores

### 🔴 **Errores Comunes y Soluciones**

#### **Error 400 - Bad Request**
```json
{
  "statusCode": 400,
  "message": [
    "loanAmount must not be less than 1000",
    "months must not be greater than 60"
  ],
  "error": "Bad Request"
}
```
**Solución:** Verificar validaciones en el body:
- `loanAmount`: 1,000 - 100,000
- `months`: 1 - 60
- `email`: formato válido
- Campos requeridos presentes

---

#### **Error 404 - Not Found**
```json
{
  "statusCode": 404,
  "message": "Simulación no encontrada",
  "error": "Not Found"
}
```
**Solución:** 
- Verificar que el ID existe
- Usar variables de colección {{simulation_id}} correctas
- Ejecutar primero el POST para crear el recurso

---

#### **Error 413 - Payload Too Large**
```json
{
  "statusCode": 413,
  "message": "File too large"
}
```
**Solución:** 
- Límite de archivos: 5MB
- Comprimir documentos grandes
- Usar formatos optimizados (PDF en lugar de imágenes)

---

#### **Error 500 - Internal Server Error**
```json
{
  "statusCode": 500,
  "message": "Internal server error"
}
```
**Solución:**
- Verificar que el servidor está corriendo (`npm run start:dev`)
- Revisar logs en la terminal del servidor
- Verificar conexión a la base de datos SQLite

---

### 🧪 **Scripts de Test Automáticos**

La colección incluye **test scripts** que:

1. **Guardan IDs automáticamente**
   ```javascript
   pm.collectionVariables.set('simulation_id', response.id);
   ```

2. **Validan respuestas exitosas**
   ```javascript
   pm.test('Status code is 200 or 201', function() {
       pm.expect(pm.response.code).to.be.oneOf([200, 201]);
   });
   ```

3. **Verifican estructura de datos**
   ```javascript
   pm.test('Simulation has payment schedule', function() {
       pm.expect(response.paymentSchedule).to.be.an('array');
   });
   ```

---

## 📊 **Resumen de Endpoints**

### Totales por Entidad

| Entidad | GET | POST | PUT/PATCH | DELETE | **Total** |
|---------|-----|------|-----------|--------|-----------|
| Simulations | 2 | 1 | 1 | 1 | **5** |
| Requests | 3 | 1 | 1 | 1 | **6** |
| Payment Schedules | 4 | 0 | 1 | 1 | **6** |
| Documents | 6 | 1 | 1 | 1 | **9** |
| **TOTAL** | **15** | **3** | **4** | **4** | **26** |

---

## 🎯 **Checklist de Testing**

### Antes de Empezar
- [ ] Servidor NestJS corriendo (`npm run start:dev`)
- [ ] Postman instalado y abierto
- [ ] Colección importada correctamente
- [ ] Variable `base_url` configurada

### Testing Básico (CRUD)
- [ ] ✅ POST: Crear simulación
- [ ] ✅ GET: Listar todas las simulaciones
- [ ] ✅ GET: Ver simulación por ID
- [ ] ✅ PUT: Actualizar simulación
- [ ] ✅ DELETE: Eliminar simulación
- [ ] ✅ POST: Crear solicitud
- [ ] ✅ PATCH: Actualizar estado de solicitud
- [ ] ✅ POST: Subir documento

### Testing Avanzado
- [ ] 🔍 Filtrar solicitudes por estado
- [ ] 🔍 Obtener pagos pendientes
- [ ] 🔍 Estadísticas de documentos
- [ ] 🔍 Filtrar documentos por tipo
- [ ] 🔄 Actualizar cronograma de pagos
- [ ] 🔄 Recalcular simulación con nuevos valores

### Validación de Errores
- [ ] ❌ Validación de campos (400)
- [ ] ❌ Recurso no encontrado (404)
- [ ] ❌ Archivo muy grande (413)

---

## 📞 **Soporte**

Si encuentras problemas:

1. **Verificar servidor:**
   ```powershell
   cd c:\Users\morap\OneDrive\Desktop\examen\loan-simulator
   npm run start:dev
   ```

2. **Revisar logs en la terminal del servidor**

3. **Verificar que la base de datos existe:**
   - Archivo: `loan-simulator.db`
   - Se crea automáticamente al iniciar el servidor

---

**¡Listo para probar! 🚀**

Empieza con la carpeta **"1. Loan Simulations"** y sigue el workflow recomendado.
