# Dashboard V2

Dashboard web estático para visualización y gestión de KPIs trimestrales con enfoque OKR y seguimiento de SLA para ORPEL.

## Resumen

Este proyecto presenta una interfaz moderna para:

- visualizar indicadores clave de negocio agrupados por Key Results
- cargar, editar y eliminar datos desde la interfaz
- importar información en formato CSV
- calcular KPIs en el navegador a partir de fórmulas configurables
- consultar métricas de cumplimiento comercial, operativo, calidad y servicio

La solución funciona completamente en frontend y persiste la información en `localStorage`, por lo que no requiere backend para pruebas, demos o despliegues estáticos.

## Características principales

- Landing page de presentación del dashboard
- Vista principal con scorecards, tarjetas KPI y gráficos
- Módulo de carga de datos manual y por CSV
- Configuración centralizada en `config.json`
- Motor de cálculo de KPIs sin uso de `eval()`
- Validación y saneamiento básico de datos antes de persistirlos
- Dataset de ejemplo para pruebas rápidas en `example_data/`

## Tecnologías

- HTML5
- CSS3
- JavaScript Vanilla
- Chart.js
- `localStorage` del navegador

## Estructura del proyecto

```text
dashboard_v2/
|-- assets/
|-- example_data/
|-- scripts/
|   |-- charts.js
|   |-- dataManager.js
|   |-- kpiEngine.js
|   `-- tutorial.js
|-- config.json
|-- data_schema.json
|-- dashboard.html
|-- index.html
`-- upload.html
```

## Puesta en marcha

Como es un proyecto estático, puedes abrirlo de dos maneras:

### Opción 1: abrir directamente en el navegador

Abre [index.html](c:\Users\diego\Documents\Codigo\dashboard-v2\dashboard_v2\index.html).

### Opción 2: levantar un servidor local

Si prefieres evitar restricciones del navegador al trabajar con archivos locales, puedes usar:

```powershell
python -m http.server 8000
```

Luego abre:

```text
http://localhost:8000
```

## Flujo de uso

1. Entra a la landing desde `index.html`.
2. Navega al dashboard en `dashboard.html`.
3. Carga datos desde `upload.html`.
4. Importa archivos CSV de ejemplo o registra datos manualmente.
5. Revisa el comportamiento de los KPIs y su cumplimiento contra metas.

## Datos y configuración

- [config.json](c:\Users\diego\Documents\Codigo\dashboard-v2\dashboard_v2\config.json) define negocio, KR, KPIs, fórmulas, metas y tablas asociadas.
- [data_schema.json](c:\Users\diego\Documents\Codigo\dashboard-v2\dashboard_v2\data_schema.json) define la estructura esperada para la carga de datos.
- La carpeta [example_data](c:\Users\diego\Documents\Codigo\dashboard-v2\dashboard_v2\example_data) contiene archivos CSV listos para pruebas.

## Consideraciones técnicas

- Los datos se guardan en el navegador, no en una base de datos.
- La persistencia depende del dispositivo y perfil del navegador utilizado.
- Si se limpia el almacenamiento local, la información cargada se pierde.
- El proyecto está pensado para prototipado, demos funcionales y visualización local o estática.

## Posibles mejoras futuras

- integración con backend y base de datos
- autenticación de usuarios
- exportación de reportes
- versionado de datasets
- filtros por rango de fechas y responsables
- despliegue automatizado

## Autor

Desarrollado por GoldenDiegos.
