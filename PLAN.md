# Mi Ordenador Mágico — plan inicial

App que simula un "ordenador de juguete" para niños y niñas de 4–5 años, en español e inglés.

Mockups: https://claude.ai/artifact/NzFcQ8odb3Y8iNBR7BHXBF

## Tecnologías

| Pieza | Elección | Por qué |
|---|---|---|
| Plataforma | **Web app instalable (PWA)** | Destino: **PC con Linux y teclado externo** (Android descartado). Se usa en **Google Chrome** (voces de Google naturales; Firefox/Chromium suenan robóticos) y se instala a pantalla completa y funciona sin conexión. Si hace falta un modo kiosco más cerrado (que no se pueda salir con Alt+Tab, etc.), se empaqueta con **Tauri** sin reescribir nada. |
| Framework | **React + TypeScript + Vite** | Ecosistema grande, tipado para no romper juegos al iterar, arranque y recarga muy rápidos. |
| Estilos y animación | CSS con variables + **Motion** (framer-motion) | Animaciones suaves de premio, rebotes, transiciones entre pantallas. |
| Idiomas | **i18next / react-i18next** | Textos de interfaz por idioma. El *contenido* de los juegos (palabras, sonidos, orden de letras) va en ficheros de datos separados por idioma, porque no se traduce: se adapta. |
| Audio | **Howler.js** + clips grabados (MP3/OGG) | Los sonidos de letras ("mmmm", "sss") no salen bien con la voz sintética del navegador; necesitan grabaciones. La voz sintética (Web Speech API) sirve de respaldo para frases. |
| Escritura a mano (demostración) | SVG con trazos animados | Se ve cómo se escribe cada letra y número, trazo a trazo. El niño o la niña mira; no tiene que dibujar con el ratón. |
| Entrada | **Teclado físico** | Todo se juega con el teclado de verdad: letras, números, ESPACIO, INTRO, flechas y ESC. El ratón queda solo como apoyo (clic en opciones grandes); nunca hay que arrastrar ni dibujar. |
| Estado y progreso | **Zustand** + `localStorage` | Sin cuentas ni servidor: ningún dato del niño sale del dispositivo. |
| Tipografía | **Fredoka** (interfaz) + **Andika** (letras que se enseñan) | Andika está diseñada para aprender a leer: "a" y "g" de un solo piso, como las escriben en el cole. |
| Pruebas | Vitest + Playwright | Lógica de juegos y recorridos completos. |

## Principios de diseño para 4–5 años

- Nada de leer para jugar: cada instrucción se **escucha** (botón de altavoz siempre visible).
- Elementos grandes y claros (≥ 80 px en juegos), sin menús anidados. El menú de inicio también se maneja con flechas + INTRO.
- Errores sin castigo: la opción incorrecta tiembla y Pixi anima a probar otra vez. Sin cronómetros.
- Rondas cortas (5 preguntas) y premio visible (estrellas).
- No hay teclado en pantalla: se usa el **teclado de verdad**. En pantalla se muestra una pista con la tecla a buscar (desactivable).
- Nada de dibujar ni arrastrar con el ratón: las respuestas se dan con el teclado.
- Zona de padres protegida (mantener pulsado el candado 3 s): idioma, mayúsculas/minúsculas, rango de números, tiempo de juego y progreso.
- Español: orden de letras habitual en el cole (vocales → M, P, L, S, T…), método silábico, incluye Ñ.
  Inglés: orden fonético (s, a, t, p, i, n…), palabras CVC (cat, sun, dog).

## Los 10 juegos

| # | Juego | Qué aprende | Cómo se juega |
|---|---|---|---|
| 1 | **Teclado mágico** | Reconocer letras y números | Juego libre: pulsa cualquier tecla y aparece la letra gigante, suena su nombre y su sonido y sale un dibujo ("M de mono"). |
| 2 | **¿Qué letra suena?** | Sonido → grafía | Pixi dice un sonido ("mmmm"); pulsa esa letra en el teclado (se muestran 3 tarjetas como ayuda). |
| 3 | **¿Con qué empieza?** | Conciencia fonológica (sonido inicial) | Sale un dibujo (sol) y se escucha la palabra; pulsa en el teclado la letra con la que empieza. |
| 4 | **¿Cómo se escribe?** | Ver la escritura a mano de letras y números | Pulsa una tecla y la letra o el número se escribe solo, trazo a trazo, con flechas numeradas. Se puede repetir y ver más despacio. |
| 5 | **Parejas de letras** | Mayúscula ↔ minúscula | Memoria de cartas boca abajo: encuentra A con a, M con m… (4 a 6 parejas). Se juega con flechas e INTRO. |
| 6 | **Junta sílabas** | Lectura silábica | Se unen dos bloques que suenan (ma + pa) y aparece el dibujo de la palabra (mapa). En inglés: sonidos sueltos (c-a-t). |
| 7 | **Forma la palabra** | Escribir palabras sencillas | Dibujo + palabra con huecos; escribe en el teclado la letra que falta. Niveles: 1 letra que falta → palabra completa. |
| 8 | **Cuenta y pulsa** | Contar 1–10, correspondencia uno a uno | Pulsa ESPACIO para contar cada objeto: se numera y se oye. Después escribe el número total. |
| 9 | **Llena la cesta** | Del número a la cantidad | Pixi pide "pon 5 manzanas en la cesta"; cada pulsación de ESPACIO echa una manzana y se oye el conteo; INTRO para terminar. |
| 10 | **Une los puntos** | Secuencia numérica | Pulsa los números en orden en el teclado (1 → 9, luego 10) y se va trazando la línea hasta descubrir un dibujo, que luego se anima. |

## Mockups incluidos

1. Inicio con los 10 juegos, estrellas, selector ES/EN y candado de padres.
2. ¿Qué letra suena?
3. Forma la palabra
4. Cuenta y pulsa
5. ¿Cómo se escribe?
6. Zona de padres (idioma, ajustes y progreso)

Marco grueso tipo juguete alrededor de la pantalla; sin teclado en pantalla.

## Estado

- ✅ Base de la app: marco del portátil, menú con flechas/INTRO, ES/EN, zona de padres, progreso local, PWA.
- ✅ Los 10 juegos.

## Siguientes pasos propuestos

1. Probar los juegos con el niño o la niña y ajustar dificultad, textos y tiempos.
2. Sustituir los emojis por ilustraciones propias.
3. Opcional: clips de voz con Piper para tener buena voz sin internet y mejores sonidos de letras.
4. Más contenido: más palabras, figuras para unir puntos, niveles de dificultad.
