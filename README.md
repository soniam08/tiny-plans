# Tiny Plans

Una máquina de cápsulas para decidir qué hacer hoy. Gira el pomo y saca una idea para comer, hacer algo o combinar las dos cosas. Puedes añadir tus propios planes y guardarlos en el navegador, sin cuentas ni conexión a un servicio externo.

## Cómo probarlo

Con Node.js 22 o superior y npm:

```bash
npm ci
npm run build
npm run preview
```

Abre la dirección que indique el terminal. El comando de previsualización usa `serve`.

## Cómo está hecho

- **JavaScript** para el sorteo, la gestión de la colección y el almacenamiento de las ideas en el navegador.
- **Three.js** para la máquina 3D, con cúpula de cristal y cápsulas animadas. Si no hay WebGL 2, se muestra una versión ilustrada con animación CSS y el sorteo sigue funcionando.
- **esbuild** genera la versión estática en `dist/`. El código de Three.js conserva su aviso de licencia MIT.

Proyecto de portfolio de Sonia Martínez.

## Organización y pruebas

- `src/ideas.js`: planes, validación de enlaces, recuperación de datos y sorteo.
- `src/gacha.js`: formulario, estado y animación CSS.
- `src/machine.js`: escena y animación Three.js.

Ejecuta `npm test` para comprobar los planes y casos límite del sorteo.
