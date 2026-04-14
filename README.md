# Challenge Performance - MLC

Repositorio correspondiente a la parte de **performance** del challenge para la posición de **QA Engineer**.

## Objetivo

Evaluar el comportamiento del endpoint:

- `POST https://dummyjson.com/products/add`

bajo dos escenarios de carga:

- **50 TPS** durante **1 minuto**
- **100 TPS** durante **1 minuto**

Para cumplir con el challenge, el script implementado:

- obtiene un **JWT válido** desde `POST /auth/login`
- reutiliza el token en el header `Authorization`
- envía `Content-Type: application/json`
- genera un valor **único** en `title` para cada request
- exporta un resumen de resultados por escenario en formato JSON
- deja evidencia de la ejecución en la carpeta `reports/`

---

## Tecnologías utilizadas

- **k6** para pruebas de performance
- **JavaScript** para el script de ejecución

---

## Estructura del proyecto

```text
challenge-performance-mlc
├─ reports
│  ├─ summary-50.json
│  ├─ summary-100.json
│  ├─ run-v1-completado.png
│  ├─ run-v1-resultado-fallos.png
│  ├─ run-v1.log
│  └─ run-v2.log
├─ scripts
│  └─ performance-test.js
├─ .gitignore
└─ README.md
```

> Los archivos `summary-50.json` y `summary-100.json` se generan al ejecutar los comandos indicados en este README.

---

## Requisitos previos

Antes de ejecutar las pruebas, debes tener instalado:

- **k6**

### Verificar instalación

Abre una terminal y ejecuta:

```bash
k6 version
```

Si el comando devuelve la versión instalada, ya puedes continuar.

---

## Instalación de k6 en Windows

Puedes instalar k6 de cualquiera de estas formas.

### Opción 1: con Winget

```powershell
winget install k6 --source winget
```

### Opción 2: con Chocolatey

```powershell
choco install k6
```

### Opción 3: instalador MSI

También puedes instalarlo descargando el instalador de k6 para Windows.

Después de instalarlo, abre una nueva terminal y valida:

```powershell
k6 version
```

---

## Endpoints utilizados

### 1) Autenticación para obtener el token JWT

**Endpoint**

```http
POST https://dummyjson.com/auth/login
```

**Headers**

```json
{
  "Content-Type": "application/json"
}
```

**Body**

```json
{
  "username": "emilys",
  "password": "emilyspass"
}
```

---

### 2) Creación de producto

**Endpoint**

```http
POST https://dummyjson.com/products/add
```

**Headers**

```json
{
  "Authorization": "Bearer <token>",
  "Content-Type": "application/json"
}
```

**Body**

```json
{
  "title": "valor-unico-por-request",
  "price": 1.23
}
```

---

## Lógica implementada

El archivo `scripts/performance-test.js` realiza lo siguiente:

1. En `setup()`, ejecuta login contra `POST /auth/login`
2. Obtiene el token JWT de la respuesta
3. Reutiliza el token para invocar `POST /products/add`
4. Genera un `title` único en cada iteración
5. Ejecuta la prueba usando `constant-arrival-rate`
6. Exporta el resumen final de cada corrida con `--summary-export`

---

## Escenarios de prueba

Se ejecutan dos escenarios separados para obtener un resumen independiente por cada nivel de carga.

### Escenario 1: 50 TPS durante 1 minuto

Ejecutar desde la raíz del proyecto:

```bash
k6 run -e TARGET_TPS=50 --summary-export=reports/summary-50.json scripts/performance-test.js
```

### Escenario 2: 100 TPS durante 1 minuto

Ejecutar desde la raíz del proyecto:

```bash
k6 run -e TARGET_TPS=100 --summary-export=reports/summary-100.json scripts/performance-test.js
```

---

## Cómo generar los reportes

Los reportes JSON se generan automáticamente al ejecutar cada comando.

### Reporte para 50 TPS

```bash
k6 run -e TARGET_TPS=50 --summary-export=reports/summary-50.json scripts/performance-test.js
```

Esto genera:

```text
reports/summary-50.json
```

### Reporte para 100 TPS

```bash
k6 run -e TARGET_TPS=100 --summary-export=reports/summary-100.json scripts/performance-test.js
```

Esto genera:

```text
reports/summary-100.json
```

---

## Resultado esperado en la carpeta `reports`

Después de ejecutar ambos escenarios, la carpeta `reports/` debe contener al menos:

```text
reports/
├─ summary-50.json
└─ summary-100.json
```

Adicionalmente, se pueden conservar como evidencia:

- logs de ejecución
- capturas de pantalla
- reporte ejecutivo
- archivos adicionales que ayuden al análisis de fallos

---

## Validaciones consideradas

Durante la ejecución del script se validó que:

- el login responda correctamente
- se obtenga un token JWT válido
- el endpoint de creación de producto responda exitosamente
- la respuesta contenga un identificador del producto
- el `title` devuelto coincida con el enviado
- cada request use un `title` diferente para evitar duplicados

---

## Métricas a revisar

En los archivos `summary-50.json` y `summary-100.json` se recomienda revisar especialmente:

- `http_req_duration`
- `http_req_failed`
- cantidad total de iteraciones
- tasa real alcanzada
- porcentaje de errores
- percentiles de respuesta, especialmente `p(95)`

---

## Evidencias

Las evidencias de ejecución se almacenan en la carpeta `reports/`, por ejemplo:

- `summary-50.json`
- `summary-100.json`
- archivos `.log`
- capturas `.png`
- reporte ejecutivo final

Esto permite contar con información suficiente para analizar una falla o comparar resultados entre escenarios.

---

## Script principal

Archivo utilizado:

```text
scripts/performance-test.js
```

Este script permite ejecutar un único escenario por corrida usando la variable de entorno `TARGET_TPS`.

Ejemplos:

```bash
k6 run -e TARGET_TPS=50 --summary-export=reports/summary-50.json scripts/performance-test.js
k6 run -e TARGET_TPS=100 --summary-export=reports/summary-100.json scripts/performance-test.js
```

---

## Ejecución recomendada paso a paso

1. Abrir una terminal en la raíz del proyecto
2. Validar que k6 esté instalado:

```bash
k6 version
```

3. Ejecutar el escenario de 50 TPS:

```bash
k6 run -e TARGET_TPS=50 --summary-export=reports/summary-50.json scripts/performance-test.js
```

4. Ejecutar el escenario de 100 TPS:

```bash
k6 run -e TARGET_TPS=100 --summary-export=reports/summary-100.json scripts/performance-test.js
```

5. Revisar la carpeta `reports/`
6. Analizar los archivos JSON y complementar con logs o capturas si corresponde

---

## Notas importantes

- Cada escenario se ejecuta por separado para obtener un archivo resumen independiente
- El endpoint `POST /products/add` requiere autenticación previa mediante JWT
- El valor de `title` se genera dinámicamente para evitar duplicados entre requests
- Los resultados pueden variar ligeramente entre ejecuciones debido a condiciones de red o disponibilidad del servicio externo

---

## Entregables de este repositorio

Este repositorio incluye o puede incluir:

- script de performance en k6
- README con instrucciones de instalación y ejecución
- resúmenes JSON por escenario
- logs de ejecución
- capturas de evidencia
- reporte ejecutivo para público no técnico

---

## Autor

Desarrollado por **MLC** como parte del challenge técnico para la posición de **QA Engineer**.