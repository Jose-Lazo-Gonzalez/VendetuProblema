# API de VendeTuProblema (Sprint 2)

## 1. Información general

- **URL base:** `http://localhost:3000/api`
- **Formato de datos:** JSON
- **Formato de error en toda la API:** `{ "error": "mensaje" }`
- **Entidad principal:** `problema`, el problema que publica un cliente y al que los profesionales envían ofertas.
- **Autenticación:** no hay en este sprint (llega en el Sprint 3). Hasta entonces, `id_cliente` se envía en el cuerpo del POST.

## 2. Resumen de rutas

| Método | Ruta | Qué hace | Respuesta correcta | Errores posibles | Reglas de negocio |
|---|---|---|---|---|---|
| GET | `/api/estado` | Comprueba que el servidor y la base de datos responden | 200 `{ "estado": "ok" }` | 500 | Ruta de prueba |
| GET | `/api/problemas` | Lista problemas (por defecto los abiertos) con filtros y paginación | 200 + lista paginada | 400 | — |
| GET | `/api/problemas/:id` | Devuelve un problema | 200 + objeto | 400, 404 | — |
| POST | `/api/problemas` | Publica un problema | 201 + problema creado | 400 | RN-03, estado inicial abierto |
| PUT | `/api/problemas/:id` | Edita un problema | 200 + problema modificado | 400, 404, 409 | RN-03, RN-04 |
| PATCH | `/api/problemas/:id/cancelar` | Cancela un problema (en lugar de borrarlo) | 200 + problema cancelado | 400, 404, 409 | RN-04, no cancelar con contratación |

Respecto al diseño del Sprint 1 no cambia ninguna ruta. La única diferencia es que `id_cliente` va en el cuerpo hasta que exista el inicio de sesión. Las rutas del resto de entidades (usuarios, ofertas, contrataciones, pagos, mensajes...) siguen como en el Sprint 1 y se implementan en los siguientes sprints.

## 3. Detalle de cada ruta

### GET /api/estado

- **Descripción:** hace una consulta sencilla a la base de datos para comprobar que todo responde.
- **Respuesta 200:**

```json
{ "estado": "ok" }
```

- **Error 500:** `{ "error": "Error interno del servidor" }`

### GET /api/problemas

- **Descripción:** lista los problemas. Por defecto solo los que tienen `estado=abierto`.
- **Query (opcionales):**
  - `categoria`: id de la categoría.
  - `estado`: `abierto`, `cerrado` o `cancelado`.
  - `page`: página, por defecto 1.
  - `limit`: elementos por página, por defecto 10 y máximo 50.
- **Respuesta 200:**

```json
{
  "datos": [
    {
      "id": 1,
      "id_cliente": 1,
      "id_categoria": 1,
      "titulo": "Grifo con fuga",
      "descripcion": "El grifo de la cocina pierde agua.",
      "estado": "abierto",
      "prioritario": true,
      "fecha_publicacion": "2026-11-19T18:45:00Z"
    }
  ],
  "pagina": 1,
  "limite": 10,
  "total": 5
}
```

- **Error 400:** `categoria`, `page` o `limit` no son números válidos, o `estado` no es uno de los tres valores permitidos.

### GET /api/problemas/:id

- **Parámetro de ruta:** `id`, número entero.
- **Respuesta 200:** el objeto del problema, con los mismos campos que en la lista.
- **Error 400:** `{ "error": "El id debe ser un número" }`
- **Error 404:** `{ "error": "Problema no encontrado" }`

### POST /api/problemas

- **Cuerpo de la petición:**

```json
{
  "id_cliente": 1,
  "titulo": "Fuga de agua en el baño",
  "descripcion": "Gotea el grifo del lavabo y hay humedad en la pared. Necesito que alguien lo revise esta semana.",
  "id_categoria": 1,
  "prioritario": true
}
```

- **Campos obligatorios:** `id_cliente` (temporal hasta el Sprint 3), `titulo`, `descripcion` e `id_categoria`. `prioritario` es opcional y vale `false` por defecto.
- **Respuesta 201:**

```json
{
  "id": 6,
  "id_cliente": 1,
  "id_categoria": 1,
  "titulo": "Fuga de agua en el baño",
  "descripcion": "Gotea el grifo del lavabo y hay humedad en la pared. Necesito que alguien lo revise esta semana.",
  "estado": "abierto",
  "prioritario": true,
  "fecha_publicacion": "2026-12-03T10:00:00Z"
}
```

- **Errores 400:**
  - Faltan datos: `{ "error": "Faltan datos: id_cliente, titulo, descripcion e id_categoria son obligatorios (RN-03)" }`
  - El cliente no existe: `{ "error": "El cliente no existe" }`
  - La categoría no existe: `{ "error": "La categoría no existe" }`
  - `prioritario` no es un booleano.

### PUT /api/problemas/:id

- **Cuerpo de la petición:** `titulo`, `descripcion` e `id_categoria`, los tres obligatorios.

```json
{
  "titulo": "Fuga revisada",
  "descripcion": "Ya revisada por un fontanero.",
  "id_categoria": 1
}
```

- **Respuesta 200:** el problema con los datos modificados.
- **Error 400:** id no numérico, faltan datos (RN-03) o la categoría no existe.
- **Error 404:** `{ "error": "Problema no encontrado" }`
- **Error 409:** `{ "error": "Solo se puede editar un problema abierto (RN-04)" }`

### PATCH /api/problemas/:id/cancelar

- **Cuerpo de la petición:** ninguno.
- **Respuesta 200:** el problema con `"estado": "cancelado"`.
- **Error 400:** id no numérico.
- **Error 404:** `{ "error": "Problema no encontrado" }`
- **Error 409:**
  - El problema ya tiene una contratación: `{ "error": "No se puede cancelar un problema que ya tiene contratación" }`
  - El problema no está abierto: `{ "error": "Solo se puede cancelar un problema abierto (RN-04)" }`

## 4. Reglas de negocio implementadas en el servidor

| Código | Regla | Qué comprueba la API | Rutas que la usan | Respuesta si no se cumple |
|---|---|---|---|---|
| RN-03 | El título, la descripción y la categoría son obligatorios para publicar un problema | Que los campos existan y no estén vacíos | POST, PUT | 400 + «Faltan datos… (RN-03)» |
| RN-04 | Un problema solo admite cambios o cancelación mientras está abierto (derivada de RN-04) | Que `estado` sea `abierto` antes de editar o cancelar | PUT, PATCH cancelar | 409 + «… (RN-04)» |
| Sprint 1 | Un problema con contratación no se puede cancelar | Que no exista una fila en `contratacion` para ese problema | PATCH cancelar | 409 + «No se puede cancelar un problema que ya tiene contratación» |

## 5. Códigos HTTP usados en la API

| Código | Significado | Cuándo se usa |
|---|---|---|
| 200 | OK | Listar, ver, modificar o cancelar correctamente |
| 201 | Created | Publicar un problema correctamente |
| 400 | Bad Request | Faltan datos, id o parámetros no válidos, JSON mal formado, o categoría o cliente inexistentes |
| 404 | Not Found | El problema o la ruta no existen |
| 409 | Conflict | El problema no está abierto o ya tiene contratación |
| 500 | Internal Server Error | Fallo inesperado, sin detalles internos: `{ "error": "Error interno del servidor" }` |
