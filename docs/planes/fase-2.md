# Plan técnico de la fase 2

**Objetivo:** vida completa jugable en Windows, sin conexión, con guardado seguro.
**Requisitos:** `docs/PROGRESO.md` (fase 2) y `docs/ARQUITECTURA.md`.

## Tareas

1. **Motor** (`src/motor`). `crearMotor(sistemas)` ofrece `nuevaVida`, `avanzar` y `enviar`. Nunca modifica el mundo recibido: devuelve otro. Prueba: misma semilla y decisiones, mismo mundo.
2. **Sistemas** (`src/sistemas`): personas, salud, ánimo, sucesos y diario. Cada uno guarda sus datos en `mundo.datos.<sistema>` y avisa a los demás con eventos. Pruebas: reglas, mil vidas y validación de fichas.
3. **Guardado** (`src/guardado`). Texto con versión y suma de comprobación. Pruebas: ida y vuelta exacta, archivo dañado, copia anterior, versión futura y partida antigua de referencia.
4. **Interfaz** (`src/interfaz`): inicio, este año, perfil y resumen final.
5. **PC** (`plataformas/pc`): ventana aislada, archivos y aviso al cerrar.
6. **Pantallas** (`pruebas/pantallas`): recorrido en PC, en tamaño iPhone y en el programa de Windows real.

## Casos delicados con prueba propia

- Pulsar Envejecer con una decisión pendiente.
- Seguir jugando después de morir.
- Partida dañada en un espacio con el otro sano.
- Corte a mitad de un guardado.
- Cerrar la ventana con cambios sin guardar.
