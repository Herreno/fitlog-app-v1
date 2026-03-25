# FitLog - Aplicacion de Registro de Ejercicio Diario

Prototipo funcional interactivo de una aplicacion movil para el registro y seguimiento de actividades fisicas diarias.

## Descripcion

FitLog permite a los usuarios:
- Registrar distintos tipos de ejercicios (correr, ciclismo, natacion, pesas, yoga, etc.)
- Visualizar estadisticas de progreso con graficos interactivos
- Configurar recordatorios personalizados por dia y hora
- Consultar el historial completo de actividades

## Tecnologias utilizadas

- React 18
- JavaScript (ES6)
- CSS-in-JS (estilos en linea)

## Instalacion y ejecucion local

1. Clonar el repositorio:
```bash
git clone https://github.com/Herreno/fitlog-app.git
cd fitlog-app
```

2. Instalar dependencias:
```bash
npm install
```

3. Ejecutar la aplicacion:
```bash
npm start
```

4. Abrir en el navegador: http://localhost:3000

## Estructura del proyecto

```
fitlog-app/
  public/
    index.html
  src/
    App.js          # Componente principal con todas las pantallas
    index.js        # Punto de entrada de React
  package.json
  .gitignore
  README.md
```

## Pantallas

- **Inicio**: resumen del dia, estadisticas rapidas y grafico semanal
- **Registrar**: formulario con seleccion visual de ejercicios, duracion e intensidad
- **Progreso**: estadisticas detalladas, graficos por tipo e intensidad, historial
- **Recordatorios**: gestion de notificaciones programadas

## Autores

Proyecto desarrollado como actividad academica del curso de Diseno de Interfaces de Usuario (UI/UX).