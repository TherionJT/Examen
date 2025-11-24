# Módulo de Dominio - Simulador de Préstamos

## 📋 Justificación del Dominio

### Contexto de las Imágenes Descritas

Basándome en las tres imágenes representadas en el examen, he identificado el siguiente proceso de negocio:

**Imagen 1 - Solicitud de Préstamo:**
- Pantalla inicial donde el usuario ingresa el **monto deseado** y selecciona el **plan de pago** (ej: 12 meses)
- Representa la fase de **exploración** donde el usuario define sus necesidades de financiamiento

**Imagen 2 - Resultado de la Simulación:**
- Muestra los resultados calculados: monto, tasa de interés, plazo, cuota mensual, intereses totales y total a pagar
- Representa la fase de **simulación** donde se calculan las condiciones del préstamo
- Incluye implícitamente una tabla de amortización con el detalle mes a mes

**Imagen 3 - Datos Personales:**
- Formulario de captura de información: nombre completo, número de documento, correo electrónico, teléfono
- Campo para **cargar un documento** (identificación, comprobante de ingresos, etc.)
- Representa la fase de **solicitud formal** donde el usuario compromete su interés

### Flujo de Negocio Identificado

```
1. SIMULACIÓN → 2. EVALUACIÓN → 3. SOLICITUD FORMAL → 4. APROBACIÓN/RECHAZO
```

Este dominio modela un proceso típico de **originación de préstamos** donde:
1. El usuario simula diferentes escenarios
2. Evalúa las condiciones ofrecidas
3. Formaliza una solicitud con sus datos personales y documentación
4. La entidad financiera evalúa y responde a la solicitud

---

## 🏗️ Arquitectura del Dominio

El módulo se estructura en **4 entidades principales** con sus relaciones:

```
LoanSimulation (1) ←→ (N) PaymentSchedule
LoanRequest (1) ←→ (N) LoanDocument
```

---

## 📊 Entidades del Dominio

### 1. LoanSimulation (Simulación de Préstamo)

**Propósito:** Representa una simulación de préstamo realizada por un usuario. Contiene los resultados del cálculo financiero basado en el monto solicitado y el plazo deseado.

**Corresponde a:** - "Resultado de la simulación"

**Atributos:**

| Campo | Tipo | Descripción |
|-------|------|-------------|
| `id` | UUID | Identificador único de la simulación |
| `loanAmount` | Decimal(10,2) | Monto del préstamo solicitado |
| `interestRate` | Decimal(5,2) | Tasa de interés anual aplicada (%) |
| `months` | Integer | Plazo del préstamo en meses |
| `monthlyPayment` | Decimal(10,2) | Cuota mensual calculada |
| `totalInterest` | Decimal(10,2) | Total de intereses a pagar |
| `totalAmount` | Decimal(10,2) | Monto total a pagar (capital + intereses) |
| `createdAt` | Timestamp | Fecha y hora de creación de la simulación |
| `paymentSchedule` | Relación 1:N | Tabla de amortización asociada |

**Responsabilidades:**
- Almacenar los parámetros y resultados de una simulación
- Servir como registro histórico de simulaciones realizadas
- Proporcionar la base para generar el plan de pagos detallado

---

### 2. PaymentSchedule (Cronograma de Pagos)

**Propósito:** Representa cada cuota individual del plan de amortización. Desglosa cómo se distribuye cada pago mensual entre capital e intereses.

**Corresponde a:** Tabla de amortización implícita en Imagen 2

**Atributos:**

| Campo | Tipo | Descripción |
|-------|------|-------------|
| `id` | UUID | Identificador único del registro |
| `month` | Integer | Número de mes (1, 2, 3...) |
| `payment` | Decimal(10,2) | Monto de la cuota mensual |
| `principal` | Decimal(10,2) | Parte que amortiza el capital |
| `interest` | Decimal(10,2) | Parte que corresponde a intereses |
| `balance` | Decimal(10,2) | Saldo pendiente después del pago |
| `loanSimulation` | Relación N:1 | Simulación a la que pertenece |

**Responsabilidades:**
- Detallar la composición de cada pago mensual
- Mostrar la evolución del saldo del préstamo
- Permitir al usuario ver cómo se distribuye su pago

**Reglas de Negocio:**
- El `balance` del último mes debe ser 0 (o muy cercano a 0)
- La suma de todos los `payment` debe igualar el `totalAmount` de la simulación
- Cada mes: `payment = principal + interest`

---

### 3. LoanRequest (Solicitud de Préstamo)

**Propósito:** Representa una solicitud formal de préstamo con todos los datos personales del solicitante. Es el compromiso del usuario de aplicar para un préstamo.

**Corresponde a:** Imagen 3 - "Datos personales"

**Atributos:**

| Campo | Tipo | Descripción |
|-------|------|-------------|
| `id` | UUID | Identificador único de la solicitud |
| `fullName` | String(255) | Nombre completo del solicitante |
| `documentNumber` | String(50) | Número de documento de identidad |
| `email` | String(255) | Correo electrónico |
| `phone` | String(50) | Número de teléfono |
| `requestedAmount` | Decimal(10,2) | Monto solicitado |
| `requestedMonths` | Integer | Plazo solicitado en meses |
| `status` | Enum | Estado: `pending`, `in_review`, `approved`, `rejected` |
| `rejectionReason` | Text | Motivo del rechazo (si aplica) |
| `approvedAmount` | Decimal(10,2) | Monto aprobado (puede diferir del solicitado) |
| `approvedMonths` | Integer | Plazo aprobado (puede diferir del solicitado) |
| `createdAt` | Timestamp | Fecha de creación de la solicitud |
| `updatedAt` | Timestamp | Última actualización |
| `documents` | Relación 1:N | Documentos adjuntos a la solicitud |

**Responsabilidades:**
- Almacenar la información del solicitante
- Gestionar el ciclo de vida de la solicitud (estados)
- Vincular documentos respaldatorios
- Registrar las condiciones aprobadas vs. solicitadas

---

### 4. LoanDocument (Documento Adjunto)

**Propósito:** Representa archivos documentales que el solicitante adjunta a su solicitud (identificación, comprobantes de ingresos, etc.).

**Corresponde a:** Campo "cargar documento" en Imagen 3

**Atributos:**

| Campo | Tipo | Descripción |
|-------|------|-------------|
| `id` | UUID | Identificador único del documento |
| `originalName` | String(255) | Nombre original del archivo |
| `filePath` | String(500) | Ruta de almacenamiento del archivo |
| `mimeType` | String(100) | Tipo MIME del archivo |
| `fileSize` | Integer | Tamaño del archivo en bytes |
| `documentType` | Enum | Tipo: `identity`, `income_proof`, `other` |
| `uploadedAt` | Timestamp | Fecha y hora de carga |
| `loanRequest` | Relación N:1 | Solicitud a la que pertenece |

**Responsabilidades:**
- Registrar metadatos de documentos adjuntos
- Clasificar documentos por tipo
- Facilitar la gestión de archivos del sistema

---

## 🔗 Relaciones Entre Entidades

### 1. LoanSimulation ←→ PaymentSchedule (1:N)

**Tipo:** Uno a Muchos

**Descripción:** Una simulación tiene múltiples registros de pagos mensuales que conforman su tabla de amortización.

**Cardinalidad:**
- Una `LoanSimulation` tiene muchos `PaymentSchedule` (igual al número de meses)
- Un `PaymentSchedule` pertenece a una única `LoanSimulation`

**Configuración:**
- **Cascada:** `true` - Al eliminar una simulación, se eliminan automáticamente todos sus pagos
- **OnDelete:** `CASCADE` - Garantiza integridad referencial

**Justificación:**
Esta relación modela la tabla de amortización. Cada simulación genera un plan de pagos completo que debe mantenerse consistente. Si la simulación se elimina, sus pagos asociados no tienen sentido por sí solos.

```typescript
// En LoanSimulation
@OneToMany(() => PaymentSchedule, (payment) => payment.loanSimulation, {
  cascade: true,
})
paymentSchedule: PaymentSchedule[];

// En PaymentSchedule
@ManyToOne(() => LoanSimulation, (simulation) => simulation.paymentSchedule, {
  onDelete: 'CASCADE',
})
loanSimulation: LoanSimulation;
```

---

### 2. LoanRequest ←→ LoanDocument (1:N)

**Tipo:** Uno a Muchos

**Descripción:** Una solicitud puede tener múltiples documentos adjuntos (DNI, recibos de sueldo, declaraciones, etc.).

**Cardinalidad:**
- Una `LoanRequest` puede tener muchos `LoanDocument`
- Un `LoanDocument` pertenece a una única `LoanRequest`

**Configuración:**
- **Cascada:** `true` - Al eliminar una solicitud, se eliminan sus documentos
- **OnDelete:** `CASCADE` - Mantiene integridad referencial

**Justificación:**
Los documentos son parte integral de una solicitud. Una solicitud puede requerir múltiples archivos para su evaluación (identificación, comprobante de ingresos, referencias, etc.). Si la solicitud se elimina, sus documentos asociados también deben eliminarse para mantener consistencia.

```typescript
// En LoanRequest
@OneToMany(() => LoanDocument, (document) => document.loanRequest, {
  cascade: true,
})
documents: LoanDocument[];

// En LoanDocument
@ManyToOne(() => LoanRequest, (request) => request.documents, {
  onDelete: 'CASCADE',
})
loanRequest: LoanRequest;
```

---

### ❓ Relación Implícita (No Implementada)

**LoanSimulation ←→ LoanRequest**

Aunque no existe una relación directa en el modelo, existe una **relación semántica** en el flujo de negocio:

1. Un usuario realiza una o más `LoanSimulation`
2. Basándose en los resultados, decide crear una `LoanRequest`
3. Los valores de `requestedAmount` y `requestedMonths` probablemente provienen de una simulación previa

**¿Por qué no se implementó?**
- No es obligatorio que toda simulación derive en una solicitud
- No es obligatorio que toda solicitud provenga de una simulación (el usuario podría ingresar directamente)
- Permite independencia entre ambos procesos
- En una evolución futura, podría agregarse un campo `originSimulationId` en `LoanRequest` para tracking

---

## 📐 Reglas Principales del Negocio

### 1. Cálculo de Simulaciones

**Sistema de Amortización:** Francés (cuota fija)

**Fórmula de Cuota Mensual:**
```
M = P × [r × (1 + r)^n] / [(1 + r)^n - 1]

Donde:
M = Cuota mensual
P = Monto del préstamo (principal)
r = Tasa de interés mensual (tasa anual / 12 / 100)
n = Número de meses
```

**Reglas:**
- La tasa de interés anual es fija: **15%**
- El monto mínimo de préstamo es **1,000**
- El plazo mínimo es **1 mes**
- El plazo máximo es **60 meses** (5 años)
- Todos los montos se redondean a 2 decimales

### 2. Tabla de Amortización

**Reglas de Cálculo:**
```
Para cada mes:
  Interés del mes = Saldo pendiente × Tasa mensual
  Amortización del capital = Cuota - Interés del mes
  Nuevo saldo = Saldo anterior - Amortización del capital
```

**Validaciones:**
- La suma de todas las cuotas debe igualar el `totalAmount`
- El saldo final debe ser 0 (o cercano por redondeos)
- El interés mensual decrece con el tiempo
- La amortización de capital aumenta con el tiempo

### 3. Gestión de Solicitudes

**Estados Permitidos:**
```
pending → in_review → approved
                   └→ rejected
```

**Transiciones de Estado:**
- **pending → in_review:** Automático cuando se completa la documentación
- **in_review → approved:** Requiere especificar `approvedAmount` y `approvedMonths`
- **in_review → rejected:** Requiere especificar `rejectionReason`

**Reglas de Negocio:**

1. **Monto Máximo:** No puede exceder **100,000**
2. **Plazo Máximo:** No puede exceder **60 meses**
3. **Aprobación:**
   - El `approvedAmount` NO puede superar el `requestedAmount`
   - El `approvedAmount` puede ser menor (contrapropuesta)
   - Debe especificarse `approvedMonths`
4. **Rechazo:**
   - Debe especificarse `rejectionReason`
   - Los campos `approvedAmount` y `approvedMonths` quedan nulos
5. **Eliminación:**
   - Solo se pueden eliminar solicitudes en estado `pending`
   - Solicitudes aprobadas o rechazadas no se pueden eliminar (auditoría)

### 4. Gestión de Documentos

**Tipos de Documentos:**
- `identity`: Documento de identidad (DNI, pasaporte, etc.)
- `income_proof`: Comprobante de ingresos (recibo de sueldo, declaración de impuestos)
- `other`: Otros documentos relevantes

**Restricciones:**
- **Formatos permitidos:** PDF, JPG, JPEG, PNG, DOC, DOCX
- **Tamaño máximo:** 5 MB por archivo
- **Cantidad:** Sin límite (una solicitud puede tener múltiples documentos)

**Reglas:**
- Los documentos se almacenan físicamente en la carpeta `uploads/`
- El nombre del archivo se genera automáticamente para evitar colisiones
- Se conserva el `originalName` para mostrar al usuario
- Al eliminar una solicitud, sus documentos también se eliminan

### 5. Validaciones Globales

**Para Simulaciones:**
```typescript
- loanAmount >= 1000
- loanAmount > 0
- months >= 1 && months <= 60
```

**Para Solicitudes:**
```typescript
- fullName: requerido, no vacío
- documentNumber: requerido, no vacío
- email: formato válido de email
- phone: requerido, no vacío
- requestedAmount >= 1000 && <= 100000
- requestedMonths >= 1 && <= 60
```

### 6. Integridad Referencial

**Cascadas Configuradas:**
- Eliminar `LoanSimulation` → Elimina sus `PaymentSchedule`
- Eliminar `LoanRequest` → Elimina sus `LoanDocument`

**Protecciones:**
- No se puede eliminar una `LoanRequest` si no está en estado `pending`
- Los archivos físicos deben eliminarse cuando se elimina un `LoanDocument`

---

## 🎯 Casos de Uso Implícitos (No Implementados por Restricción)

Aunque no se implementaron casos de uso formales (por las restricciones del ejercicio), el dominio soporta los siguientes flujos:

1. **Simular Préstamo:** Calcular condiciones de un préstamo
2. **Consultar Simulaciones:** Ver simulaciones históricas
3. **Crear Solicitud:** Formalizar una solicitud con datos personales
4. **Adjuntar Documentos:** Agregar archivos a una solicitud
5. **Actualizar Estado:** Aprobar o rechazar solicitudes
6. **Consultar Solicitudes:** Filtrar por estado, ver detalles

---

## 📦 Estructura de Carpetas

```
src/loan/
├── entities/
│   ├── loan-simulation.entity.ts      # Entidad de simulación
│   ├── payment-schedule.entity.ts     # Entidad de cronograma de pagos
│   ├── loan-request.entity.ts         # Entidad de solicitud
│   └── loan-document.entity.ts        # Entidad de documentos
├── dtos/
│   ├── create-loan-simulation.dto.ts  # DTO para crear simulación
│   ├── create-loan-request.dto.ts     # DTO para crear solicitud
│   ├── update-loan-request.dto.ts     # DTO para actualizar solicitud
│   ├── create-loan-document.dto.ts    # DTO para crear documento
│   ├── loan-simulation-response.dto.ts # DTO de respuesta simulación
│   └── loan-request-response.dto.ts   # DTO de respuesta solicitud
├── services/
│   ├── loan-simulation.service.ts     # Lógica de simulaciones
│   └── loan-request.service.ts        # Lógica de solicitudes
├── loan.controller.ts                 # Controlador HTTP
├── loan.module.ts                     # Módulo NestJS
└── README.md                          # Esta documentación
```

---

## 🔧 Tecnologías Utilizadas

- **NestJS 10:** Framework backend
- **TypeORM:** ORM para persistencia
- **SQLite:** Base de datos (desarrollo)
- **TypeScript:** Lenguaje tipado
- **class-validator:** Validación de DTOs
- **Multer:** Manejo de archivos

---

## 🚀 Endpoints Disponibles

### Simulaciones

- `POST /loan/simulations` - Crear simulación
- `GET /loan/simulations` - Listar todas las simulaciones
- `GET /loan/simulations/:id` - Obtener simulación por ID
- `DELETE /loan/simulations/:id` - Eliminar simulación

### Solicitudes

- `POST /loan/requests` - Crear solicitud
- `GET /loan/requests` - Listar solicitudes (filtrable por estado)
- `GET /loan/requests/:id` - Obtener solicitud por ID
- `PATCH /loan/requests/:id` - Actualizar estado de solicitud
- `DELETE /loan/requests/:id` - Eliminar solicitud (solo pending)

### Documentos

- `POST /loan/requests/:id/documents` - Adjuntar documento
- `GET /loan/requests/:id/documents` - Listar documentos de solicitud
- `DELETE /loan/documents/:id` - Eliminar documento

---

## 📝 Notas de Implementación

### Decisiones de Diseño

1. **Separación de Simulación y Solicitud:** Permite que los usuarios exploren sin compromiso antes de solicitar formalmente.

2. **Estados de Solicitud:** Permiten rastrear el flujo completo desde la creación hasta la aprobación/rechazo.

3. **Múltiples Documentos:** Una solicitud puede requerir varios archivos para evaluación completa.

4. **Cascada en Relaciones:** Garantiza consistencia al eliminar datos, evitando huérfanos.

5. **Cálculo en el Servicio:** La lógica de cálculo está en el servicio, no en las entidades (separación de responsabilidades).

### Limitaciones Actuales

- **Sin persistencia de usuarios:** No hay entidad de usuario/cliente
- **Sin historial de cambios:** No se registran auditorías de modificaciones
- **Tasa fija:** La tasa de interés es constante para todos los préstamos
- **Sin scoring crediticio:** No se evalúa el riesgo del solicitante
- **Sin workflow complejo:** Las transiciones de estado son básicas

### Posibles Extensiones

1. **Entidad Cliente:** Relacionar simulaciones y solicitudes con un cliente específico
2. **Scoring:** Agregar evaluación de riesgo automática
3. **Tasas Variables:** Diferentes tasas según perfil del cliente
4. **Garantías:** Entidad para registrar garantías asociadas al préstamo
5. **Pagos:** Entidad para registrar pagos reales realizados
6. **Notificaciones:** Sistema de alertas por email/SMS

---

## ✅ Cumplimiento de Requisitos

### ✓ Entidades

- [x] **LoanSimulation** - Simulación de préstamo
- [x] **PaymentSchedule** - Cronograma de pagos
- [x] **LoanRequest** - Solicitud de préstamo
- [x] **LoanDocument** - Documentos adjuntos

### ✓ Relaciones

- [x] **1:N** - LoanSimulation → PaymentSchedule
- [x] **1:N** - LoanRequest → LoanDocument

### ✓ Estructura

- [x] Carpeta `entities/` con todas las entidades en TypeORM
- [x] Carpeta `dtos/` con DTOs para todas las entidades
- [x] Servicios con lógica de negocio mínima

### ✓ Documentación

- [x] Justificación del dominio según las imágenes
- [x] Descripción clara de cada entidad
- [x] Relaciones entre entidades explicadas
- [x] Reglas principales del negocio

### ✓ Restricciones Respetadas

- [x] No se definieron Value Objects
- [x] No se definió agregado principal
- [x] No se definieron casos de uso formales
- [x] No se incluyeron diagramas

---

**Versión:** 1.0  
**Fecha:** Noviembre 2025  
**Framework:** NestJS con TypeORM
