# ERP SG Creativa · demo

Demo navegable con datos ficticios. No se conecta a SUNAT, bancos ni correo.

## Cómo abrirla
```
py -3.12 -m http.server 8765 -d D:\claude\01_clientes\sg-creativa\erp-demo
```
Luego entrar a http://localhost:8765. Los datos se guardan en el navegador (Configuración → Datos para respaldar o reiniciar).

## Archivos
| Archivo | Secciones |
|---|---|
| index.html | Estructura, menú y estilos |
| comercial.js | CRM, Ventas (cotizaciones + PDF) |
| proyectos.js | Proyectos (obras, presupuesto vs. real, cronograma, acta) |
| operaciones.js | Compras (OC/OS), Inventario, Producción (OT) |
| finanzas.js | Tesorería, Contabilidad, Activo fijo |
| rrhh.js | Personal, tareo, planilla, SST |
| adicionales.js | Adicionales y deductivos de obra, plan de cobro por hitos y valorizaciones por avance |
| tesoreria2.js | Tesorería ampliada: flujo 13 semanas con escenarios, cobranza con promesas, conciliación bancaria, detracciones, propuesta de pagos |
| contab2.js | Contabilidad ampliada: impuestos del mes, PLE 14.1/8.1, resultados vs. mes anterior y presupuesto, centros de costo, cierre mensual con bloqueo |
| finanzas3.js | Gerencia financiera: panel de indicadores, préstamos/leasing, cartas fianza, factoring, presupuesto anual, dólares |
| cronograma2.js | Cronograma de obra estilo MS Project (tabla + Gantt, críticas, hitos, avance) e importación de PDF de MS Project (pdf.js; OCR con Tesseract si es escaneado) |
| documentos.js | Pestañas de documentos de la obra (OC cliente, cotizaciones, planos y 3D, OC Mobilidecor, fotos) con subida de archivos a IndexedDB |
| resumenes.js | Resumen financiero (estadísticas de gasto, costo estimado al terminar, eficiencia) y Resumen físico (ejecución, atrasos, qué falta) de cada obra |
| inventario2.js | Inventario sin códigos visibles, categorías Accesorios y Pintura, e inventario de herramientas con código (salidas a obra, devoluciones, mantenimiento) |
| produccion2.js | Producción simplificada: Tablero, Corte y Control de calidad con columnas Pendiente / En proceso / Culminado; cada tarjeta es una OC con archivo adjunto |
| registro.js | Registro anual en carpetas (Año → Proyecto → OC, cotizaciones, planos, actas, fotos), 107 proyectos 2024-2026, buscador; carpeta Actas en las obras |
| estados.js | Estados editables desde las listas (cotizaciones, OC, adicionales, etapa de obra) con sus efectos (crear obra, recepción, sumar al contrato) |
| rrhh2.js | RR.HH. · pestaña Estadísticas (sueldos por área, horas por obra y trabajador, planilla, SST) |
| pwa.js + sw.js + manifest.webmanifest | Instalable como app (celular y PC): botón «Instalar la app», guía para iPhone y funcionamiento básico sin conexión |
| nav.js | Historial del navegador (atrás/adelante por pantalla, pestaña y carpeta) y flecha flotante de vidrio. Una pantalla nueva se registra en la tabla P |
| gestion.js | Inicio con datos en vivo, Reportes, Configuración (roles) |

Al editar un .js, subir el número `?v=` en index.html para que el navegador no use la versión vieja.

## Para confirmar con el contador
Detracción y código de servicio, cuentas contables, tasas de depreciación, RMV, AFP, renta de 5ta, régimen laboral (REMYPE), factor de costo por hora (1.45), RUC a usar (ver empresa.js).

## Siguiente etapa (versión real)
Supabase (base de datos y usuarios) + Vercel (web) + Nubefact (comprobantes SUNAT).

## Datos privados (no están en GitHub)
- `empresa.js`: razón social, RUC, dirección, teléfonos, web y correo reales. Si falta, el ERP usa `empresa.ejemplo.js`.
- `img/logo_*.png`, `img/iso_*.png`, `img/ccl_empresa_asociada.png`, `img/icon-*.png`: logos, sellos e iconos de la app. Se guardan solo en la copia local.
