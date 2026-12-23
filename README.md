# Euskera mágico

Plataforma para aprender euskera batua, pensada para adultos con TDAH y altas capacidades. Es un prototipo en desarrollo; el estado y los pendientes están en [_master_index.md](_master_index.md).

## Arrancar en local

Hace falta Node.js 24.

```bash
npm install
npm run dev
```

## El tutor

El tutor usa [Latxa-Qwen3.5-4B](https://huggingface.co/HiTZ/Latxa-Qwen3.5-4B) en este mismo equipo, sin enviar nada fuera. En otra terminal:

```bash
~/llama.cpp/build/bin/llama-server -m ~/modelos/HiTZ-Latxa-Qwen3.5-4B-Instruct-Q4_K_M.gguf --port 8081 -c 4096 -np 1 --jinja --reasoning off
```

- **Los ajustes de tus frases** los detecta la aplicación con las reglas de `base_conocimiento/`. Funcionan aunque el modelo esté apagado.
- **Las dudas** las contesta el modelo, que tiene que citar una de las reglas que recibe. Si no lo hace o está apagado, la aplicación enseña la regla tal como está en la base. Si no hay regla comprobada, lo dice.

Cómo compilar llama.cpp y descargar el modelo: [_master_index.md](_master_index.md), «Cuando llegue el Mac nuevo».

## Comprobar

```bash
npm test
npm run lint
npm run build
node --test evaluacion/tutor/lib.test.ts
```
