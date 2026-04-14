# Reporte Ejecutivo de Performance
## Challenge QA Engineer – Endpoint `POST /products/add`

**Proyecto:** challenge-performance-mlc  
**Herramienta utilizada:** k6  
**Responsable:** MLC

---

## 1. Resumen ejecutivo

Se realizaron pruebas de performance sobre el endpoint `POST https://dummyjson.com/products/add`, utilizando autenticación previa mediante `POST /auth/login` para obtener un JWT válido.

Las pruebas se ejecutaron en dos escenarios independientes:

- **50 TPS** durante **1 minuto**
- **100 TPS** durante **1 minuto**

En cada request se envió un valor único en el campo `title`, cumpliendo con lo solicitado en el challenge.

**Conclusión ejecutiva:**  
En el escenario de **50 TPS**, el servicio mostró tiempos de respuesta bajos y estables, pero presentó una tasa de fallos relevante. En el escenario de **100 TPS**, el servicio no logró sostener la carga objetivo, aumentó la tasa de error y se observaron iteraciones descartadas. En consecuencia, el endpoint mostró mejor comportamiento relativo con **50 TPS** que con **100 TPS**, aunque en ambos escenarios la tasa de fallos fue alta para considerarlo un resultado óptimo.

---

## 2. Objetivo de la prueba

Evaluar el comportamiento del endpoint `POST /products/add` bajo dos niveles de carga transaccional, con foco en:

- Estabilidad del servicio
- Tiempos de respuesta
- Porcentaje de errores
- Capacidad de sostener la tasa de peticiones esperada

---

## 3. Alcance

Se probó exclusivamente el flujo solicitado:

1. Autenticación en `POST /auth/login`
2. Obtención del token JWT
3. Ejecución de requests sobre `POST /products/add`
4. Envío de `Authorization: Bearer <token>`
5. Uso de `Content-Type: application/json`
6. Uso de un `title` único por cada request

No se evaluaron otros endpoints ni integraciones adicionales.

---

## 4. Metodología

Las pruebas se ejecutaron con **k6** utilizando un modelo de carga de tipo `constant-arrival-rate`, con dos corridas separadas:

### Escenario 1
- **Carga objetivo:** 50 TPS
- **Duración:** 1 minuto

### Escenario 2
- **Carga objetivo:** 100 TPS
- **Duración:** 1 minuto

Durante cada ejecución:

- Se realizó login previo para obtener el token
- Se reutilizó el JWT en las peticiones al endpoint bajo prueba
- Se generó un `title` único por cada request
- Se exportó un resumen en JSON para el análisis posterior

---

## 5. Resultados principales

### 5.1 Resumen comparativo

| Indicador | 50 TPS | 100 TPS |
|---|---:|---:|
| Duración de la prueba | 1 min | 1 min |
| Tasa objetivo | 50 TPS | 100 TPS |
| Iteraciones ejecutadas | 3001 | 5977 |
| Requests HTTP totales | 3002 | 5978 |
| Tasa real alcanzada | 49.12 iter/s | 45.55 iter/s |
| Promedio tiempo de respuesta | 316.91 ms | 342.44 ms |
| Mediana tiempo de respuesta | 315.75 ms | 319.69 ms |
| p(90) tiempo de respuesta | 327.33 ms | 372.90 ms |
| p(95) tiempo de respuesta | 338.93 ms | 427.06 ms |
| Máximo tiempo de respuesta | 901.68 ms | 1826.48 ms |
| Porcentaje de errores HTTP | 37.77% | 54.98% |
| Requests fallidas | 1134 | 3287 |
| Requests exitosas | 1867 | 2690 |
| Iteraciones descartadas | 0 | 23 |
| Validación “tiempo de respuesta < 10s” | 100% OK | 100% OK |

> Nota: la diferencia entre iteraciones y requests HTTP totales se debe a la request adicional de autenticación realizada en `setup()`.

---

### 5.2 Lectura ejecutiva de resultados

#### Escenario de 50 TPS
El sistema logró sostener una tasa muy cercana al objetivo de 50 TPS, con tiempos de respuesta bajos y consistentes. Sin embargo, la tasa de errores fue alta: **37.77%** de las requests HTTP fallaron, lo que indica que el desempeño en velocidad fue aceptable, pero la confiabilidad funcional no fue la esperada.

#### Escenario de 100 TPS
Al aumentar la carga a 100 TPS, el sistema no logró sostener la tasa objetivo. La ejecución real quedó en **45.55 iter/s**, aparecieron **23 iteraciones descartadas** y la tasa de error subió a **54.98%**. Además, los tiempos de respuesta empeoraron respecto al escenario de 50 TPS, especialmente en percentiles altos y tiempo máximo. Esto evidencia una degradación clara bajo mayor presión.

---

## 6. Hallazgos

### Hallazgo 1: buen tiempo de respuesta, pero no necesariamente buena confiabilidad
En ambos escenarios, el control de “tiempo de respuesta < 10s” se cumplió al 100%. Esto indica que el servicio respondió rápido incluso bajo carga. Sin embargo, responder rápido no fue suficiente para garantizar éxito funcional, ya que la tasa de errores fue elevada en ambas corridas.

### Hallazgo 2: el escenario de 50 TPS fue el más estable de los dos
Con **50 TPS**, el sistema sostuvo prácticamente toda la carga esperada y mantuvo un **p95 de 338.93 ms**, con un máximo de **901.68 ms**. Aun así, el porcentaje de fallos sigue siendo importante y limita una conclusión plenamente positiva.

### Hallazgo 3: el escenario de 100 TPS mostró degradación operativa
Con **100 TPS**, el sistema empeoró en confiabilidad y capacidad. La tasa real cayó a **45.55 iter/s**, el **p95** subió a **427.06 ms**, el tiempo máximo llegó a **1826.48 ms** y hubo **23 iteraciones descartadas**, lo que sugiere saturación o limitaciones para absorber esa carga.

### Hallazgo 4: la confiabilidad funcional es el principal riesgo observado
Aunque los tiempos de respuesta fueron razonables, la cantidad de requests fallidas fue alta:
- **1134** fallas en 50 TPS
- **3287** fallas en 100 TPS

Desde una perspectiva de negocio, esto implica riesgo de operaciones incompletas o inconsistentes al crear productos cuando aumenta la demanda.

---

## 7. Conclusiones

1. El escenario de **50 TPS** mostró el mejor comportamiento relativo entre los dos evaluados, con buena velocidad de respuesta y una tasa real muy cercana a la esperada.
2. El escenario de **100 TPS** evidenció degradación clara: menor capacidad real, más fallos, más variabilidad y aparición de iteraciones descartadas.
3. Aunque el servicio respondió por debajo de 10 segundos en todos los casos, la **tasa de error observada en ambas pruebas es demasiado alta** para considerar el comportamiento como plenamente satisfactorio.
4. En estas condiciones de prueba, el endpoint `POST /products/add` se comporta de forma **más aceptable en 50 TPS que en 100 TPS**, pero requiere mejoras de confiabilidad antes de considerarlo robusto para cargas elevadas.

---

## 8. Recomendaciones

### Recomendación 1
Revisar la causa de las respuestas fallidas en `POST /products/add`, ya que el principal problema observado no fue la latencia sino la confiabilidad funcional.

### Recomendación 2
Repetir la prueba controlando variables del entorno y revisando logs de backend o del servicio para identificar si los fallos se deben a validaciones, rate limiting, errores del servicio o comportamiento esperado del endpoint de prueba.

### Recomendación 3
Si este endpoint representara una operación crítica de negocio, no se recomendaría asumir que soporta 100 TPS de forma confiable sin una investigación y optimización previa.

---

## 9. Evidencias entregadas

Se adjuntan o referencian las siguientes evidencias del ejercicio:

- `scripts/performance-test.js`
- `reports/summary-50.json`
- `reports/summary-100.json`
- logs de ejecución
- capturas de pantalla de evidencia

---

## 10. Anexo técnico breve

### Endpoint de autenticación
`POST https://dummyjson.com/auth/login`

### Endpoint bajo prueba
`POST https://dummyjson.com/products/add`

### Headers requeridos
- `Authorization: Bearer <token>`
- `Content-Type: application/json`

### Body
```json
{
  "title": "string",
  "price": 1.23
}
```

### Consideración importante
Cada request usa un `title` diferente para cumplir la restricción funcional del endpoint.

---

## 11. Cierre

Este reporte resume el comportamiento observado del servicio bajo dos escenarios concretos de carga. Los resultados muestran que el endpoint respondió rápido en ambas pruebas, pero no con el nivel de confiabilidad esperado, especialmente al aumentar la carga a 100 TPS. Por ello, el principal foco de mejora no está en la velocidad, sino en la estabilidad funcional del servicio bajo concurrencia.