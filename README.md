# Yukastael · Portfolio

Portfolio personal de Yohaldo Vega (marca **Yukastael**): sitio estático en **Vite + React + TypeScript**, en español, inglés y alemán, con modo noche/día y animaciones que se pueden apagar.

- Banner con muro de diamante 3D que se rompe, terminal emergente de arranque, Home con terminal "About me", Experiencia inmersiva, Skills con certificados y repos de GitHub.
- Seguridad: CSP estricta, encabezados (`vercel.json` y `public/_headers`), datos externos saneados, correo solo como botón (variable `VITE_CONTACT_EMAIL_B64`).

## Uso
```bash
pnpm install            # solo pnpm (hay política de antigüedad de paquetes)
cp .env.example .env.local   # y rellenar VITE_CONTACT_EMAIL_B64 (correo en base64)
pnpm dev                # http://localhost:5173
pnpm build && pnpm preview --port 4173
```
Pruebas (`tests/e2e.mjs`, `tests/security.mjs`) requieren `playwright-core` y un Chromium; ver `HANDOFF.md`.

## Documentación
- `BRIEF.md`: decisiones y requisitos de Yohaldo.
- `CONTENIDO.md`: qué es real y qué es de ejemplo (datos pendientes).
- `HANDOFF.md`: estado, estructura, reglas, pendientes y notas técnicas para continuar.
