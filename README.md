# Mi Ordenador Mágico

Un "ordenador de juguete" para peques de 4–5 años: juegos de letras, sonidos y números, en español e inglés.
Se juega con el **teclado de verdad** en un PC con Linux.

## Arrancar

```bash
npm install
npm run dev        # http://localhost:5173
```

Para uso diario, crear la versión final y servirla:

```bash
npm run build
npm run preview    # o servir la carpeta dist/ con cualquier servidor
```

Desde **Google Chrome** se puede **instalar** (icono de instalar en la barra de direcciones) y queda como app a pantalla completa que funciona sin conexión.
Para que no se pueda salir con Alt+Tab, etc.: `google-chrome --kiosk http://localhost:4173`, mejor desde un usuario de Linux dedicado.

## Controles

- Flechas + INTRO: elegir juego. ESC: volver al inicio.
- Zona de padres: mantener pulsado el candado 3 segundos (con el ratón).

## Estructura

- `src/components`: marco del portátil, Pixi, cabecera de juegos, pantalla de final.
- `src/screens`: inicio y zona de padres.
- `src/games`: un fichero por juego; `src/games/logic` tiene la lógica pura con tests (`npm test`).
- `src/content/letters.ts`: palabras, dibujos y sonidos por idioma.
- `src/i18n/locales`: textos de la interfaz (es/en).
- `src/audio`: voz (Web Speech API, provisional) y efectos sintetizados.

## Voz

Usa la síntesis de voz del navegador. **Usar Google Chrome**: trae voces de Google que suenan naturales
(necesitan internet). Firefox y Chromium en Linux usan la voz del sistema (espeak), que suena robótica.
Si algún día hace falta voz buena sin internet, se pueden generar clips de audio con una voz neuronal local (p. ej. Piper).
