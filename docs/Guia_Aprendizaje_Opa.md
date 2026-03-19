# Guía de Aprendizaje: Proyecto Asesor Financiero Opa

Este documento sirve como fuente de conocimiento para NotebookLM sobre el proyecto de desarrollo web full-stack, seguridad y despliegue en la nube realizado.

## 1. Canales de Aprendizaje Recomendados (YouTube)

### midudev (Frontend y JavaScript)
*   **Enfoque:** Desarrollo Web moderno, React, Tailwind CSS y JavaScript.
*   **Utilidad:** Ideal para mejorar la interfaz visual y la interactividad del chat.
*   **Link:** [https://www.youtube.com/@midudev](https://www.youtube.com/@midudev)

### MoureDev (Lógica y Python)
*   **Enfoque:** Python desde cero, lógica de programación y desarrollo móvil.
*   **Utilidad:** Fundamental para entender el backend (`server.py`) y cómo procesar datos.
*   **Link:** [https://www.youtube.com/@mouredev](https://www.youtube.com/@mouredev)

### Fazt / Fazt Tech (Despliegue y Full Stack)
*   **Enfoque:** Tutoriales de "Cero a Producción".
*   **Utilidad:** Excelente para aprender sobre servidores, Docker y bases de datos.
*   **Link:** [https://www.youtube.com/@FaztTech](https://www.youtube.com/@FaztTech)

---

## 2. Tecnologías del Proyecto "Asesor Opa"

### Frontend (La Cara)
*   **HTML5 & Tailwind CSS:** Estructura y diseño rápido mediante clases de utilidad.
*   **Chart.js:** Librería de JavaScript para renderizar los 4 gráficos financieros.
*   **Fetch API:** Método de JavaScript para hablar con el servidor sin recargar la página.

### Backend (El Cerebro)
*   **Python (http.server):** Servidor ligero que actúa como puente (proxy) hacia la IA.
*   **Google Gemini API (Modelo 1.5-flash):** El motor de IA que genera los diagnósticos financieros.

### Infraestructura (La Casa)
*   **Docker:** Empaquetado del sitio en un contenedor para que funcione igual en cualquier PC.
*   **Google Cloud Run:** Servicio que aloja la web en internet de forma escalable.

---

## 3. Conceptos de Seguridad Implementados

### Content Security Policy (CSP)
Una capa de seguridad que indica al navegador qué fuentes de código son confiables, evitando que un atacante inyecte scripts maliciosos (XSS).

### Rate Limiting (Limitador de Tasa)
Lógica en el servidor que cuenta cuántas peticiones hace una IP por minuto (límite de 5 en este proyecto). Protege la API Key de abusos y gastos excesivos.

### Defensa en Profundidad
Limpieza de etiquetas `<script>` en las respuestas de la IA antes de renderizarlas en el chat, asegurando que solo se muestre texto o HTML seguro.

---

## 4. Ruta de Aprendizaje Sugerida
1.  **JavaScript Básico:** Entender variables y eventos (clicks de botones).
2.  **CSS con Tailwind:** Aprender a cambiar colores, sombras y márgenes visualmente.
3.  **Python Básico:** Comprender cómo se envían peticiones HTTP.
4.  **Cloud Basics:** Aprender qué es un contenedor y por qué la nube es mejor que un servidor local.
