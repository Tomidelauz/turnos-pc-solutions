# Turnos de PC Solutions

La página de turnos de mi servicio técnico de computadoras. Contás qué le pasa a tu compu y el pedido sale armado por WhatsApp.

**[Abrir la página](https://pcsolution-booking.vercel.app)**

<a href="https://pcsolution-booking.vercel.app"><img src="docs/portada.webp" width="100%" alt="Turnos de PC Solutions en la compu y en el celular"></a>

## Cómo funciona

1. El cliente deja su nombre, el equipo, el servicio que necesita y el problema.
2. El pedido se guarda en Firestore, la base de datos de Firebase.
3. Se abre WhatsApp con el mensaje escrito, listo para enviar.

## Usarla en tu computadora

Hacen falta Node.js 22 o más nuevo y un proyecto de Firebase con Firestore activado.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Completá `.env.local` con los datos de tu proyecto. Si lo publicás, revisá las reglas de Firestore: la página solo necesita permiso para crear documentos en `clientes`, no para leerlos.

## Con qué está hecho

React, Vite, Tailwind CSS, GSAP y Firebase.

---

Hecho por **[Tomás de la Uz](https://tomasdelauz.vercel.app)**. Más proyectos en [mi perfil](https://github.com/Tomidelauz).
