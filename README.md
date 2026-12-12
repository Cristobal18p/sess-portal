# 🪐 Explorando el Sistema Solar

Portal educativo interactivo para niños y niñas de **10 a 12 años (5.º y 6.º grado)**. Con la guía de **Astro**, un pequeño robot explorador, el estudiante recorre el Sistema Solar por su cuenta: prueba simulaciones, hace descubrimientos, resuelve retos y al final obtiene su certificado.


![Pantalla de inicio](docs/capturas/inicio.webp)

## 🧭 El recorrido

El estudiante avanza por un mapa con 6 paradas en orden:

| Parada | Qué se aprende |
|---|---|
| 🚀 **1. Explorador Orbital** | El Sol y los 8 planetas en orden; los más cercanos dan la vuelta más rápido. |
| 🪨 **2. Clasificador de planetas** | Planetas de roca, gigantes de gas y el cinturón de asteroides. |
| 🌗 **3. Laboratorio de eclipses** | El día y la noche, las fases de la Luna y los eclipses. |
| ⚖️ **4. Báscula de gravedad** | Por qué pesamos distinto en cada planeta. |
| 🧠 **5. ¿Mito o realidad?** | Actividad que reúne todo lo aprendido. |
| 📝 **6. Examen final** | 10 preguntas; con 7 o más se obtiene el certificado en PDF. |

Cada misión tiene 4 pasos:

- **🚀 Despegue:** una historia ilustrada plantea la pregunta.
- **🔭 Explora:** un simulador para descubrir la respuesta.
- **🎯 Retos:** 3 niveles para aplicar lo descubierto.
- **🏁 Cierre:** repaso y un video real de la NASA.

Mientras avanza, el estudiante gana estrellas (12 en total) y llena su **Diario de descubrimientos** (25 descubrimientos).

## 📸 Capturas

| | |
|---|---|
| ![Mapa de exploración](docs/capturas/mapa.webp) **Mapa de exploración:** las paradas se desbloquean en orden. | ![Despegue de la misión](docs/capturas/despegue.webp) **Despegue:** una historia ilustrada abre cada misión. |
| ![Simulador del sistema solar](docs/capturas/explora.webp) **Explora:** cada planeta tocado se vuelve un descubrimiento. | ![Reto ¿Quién soy?](docs/capturas/quien-soy.webp) **Retos:** adivinanzas con pistas que suben de nivel. |
| ![Clasificador de planetas](docs/capturas/clasificador.webp) **Clasificador:** se mira por dentro cada planeta. | ![Laboratorio de eclipses](docs/capturas/eclipses.webp) **Eclipses:** se gira la Tierra y se mueve la Luna. |
| ![Báscula de gravedad](docs/capturas/gravedad.webp) **Gravedad:** cuánto pesa y cuánto salta Astro en cada planeta. | ![Cierre de la misión](docs/capturas/cierre.webp) **Cierre:** lo más importante y un video real con subtítulos. |
| ![¿Mito o realidad?](docs/capturas/actividad.webp) **¿Mito o realidad?:** la actividad que integra todo. | ![Examen final](docs/capturas/examen.webp) **Examen final:** con pistas y una segunda oportunidad. |
| ![Nuestros materiales](docs/capturas/materiales.webp) **Materiales del equipo:** juegos, crucigrama, infografía y encuesta para descubrir más. | ![Acerca de esta app](docs/capturas/acerca.webp) **Acerca:** cómo llega la app a tu pantalla y cómo te protege. |

## ✨ Lo que lo hace especial

- **Aprender descubriendo:** el niño explora libremente y Astro le sugiere, le da pistas y celebra sus logros.
- **Astro habla:** cada mensaje se puede escuchar en voz alta, y la voz se puede apagar.
- **Para todos:** letra más grande o más pequeña, uso completo con teclado, foco visible y menos animaciones si la computadora está configurada así.
- **Seguro:** no pide registro ni correo, y el nombre del certificado nunca se guarda. El avance queda solo en el navegador del estudiante. La app no usa cookies ni sigue lo que haces; los materiales opcionales se abren desde sus propias plataformas educativas.
- **Funciona en cualquier computadora:** se usa desde el navegador sin instalar nada y se adapta a laptops y monitores.

## 🛠️ Tecnologías

| Herramienta | Para qué se usa |
|---|---|
| ![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black) | Interfaz, misiones y simuladores |
| ![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=for-the-badge&logo=vite&logoColor=white) | Desarrollo y compilación |
| ![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white) | Estilos y diseño adaptable |
| ![React Router](https://img.shields.io/badge/React_Router-8-CA4245?style=for-the-badge&logo=reactrouter&logoColor=white) | Navegación entre paradas |
| ![JavaScript](https://img.shields.io/badge/JavaScript-ES2023-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black) | Lógica de la app |
| ![Lucide](https://img.shields.io/badge/Lucide-iconos-F56565?style=for-the-badge&logo=lucide&logoColor=white) | Íconos de la interfaz |
| ![jsPDF](https://img.shields.io/badge/jsPDF-certificado-E34F26?style=for-the-badge&logo=files&logoColor=white) | Certificado en PDF, creado en el navegador |
| ![Web Speech API](https://img.shields.io/badge/Web_Speech_API-voz-4285F4?style=for-the-badge&logo=googlechrome&logoColor=white) | Voz de Astro |
| ![Netlify](https://img.shields.io/badge/Netlify-HTTPS-00C7B7?style=for-the-badge&logo=netlify&logoColor=white) | Publicación con HTTPS y cabeceras de seguridad |

## ▶️ Cómo ejecutarlo

Necesitas [Node.js](https://nodejs.org/) 22 o más reciente.

```bash
npm install
npm run dev      # servidor de desarrollo en http://localhost:5173
npm run build    # versión para publicar, en la carpeta dist/
```

**Para docentes:** agrega `?docente=1` al final del enlace para abrir todas las paradas y revisar cualquier misión sin recorrer la ruta. Este modo no guarda nada.

## 📚 Créditos

- **Ilustraciones de Astro, juegos e infografía:** elaboración propia.
- **Fotos, videos y datos de los planetas:** NASA (dominio público). Cada foto muestra su crédito en la misión.
