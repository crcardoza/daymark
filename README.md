# Daymark

Plan tasks and set browser reminders.

[Live demo](https://carlosrcardoza.uk/labs/daymark/) · [Portfolio](https://carlosrcardoza.uk/#labs) · English / Español

## Try it

Create a task, set a due time, optionally grant notifications, then mark it complete.

Local browser storage. Reminders require an open page and may be delayed in background tabs. No push subscription.

## En español

Planifica tareas y activa recordatorios del navegador. Crea una tarea con vencimiento próximo y deja la pestaña abierta. Comprueba el aviso y vuelve a abrir la página después de completarla.

## Run locally

Requires JDK 21. Run from the repository root.

```sh
javac --release 21 -encoding UTF-8 Labs.java
java Labs 8090
```

Open [127.0.0.1:8090](http://127.0.0.1:8090/). The server binds to loopback. The UI uses native browser JavaScript, HTML and CSS.

## Browser test

Keep the server running. In a second terminal with Node.js 20+ run

```sh
npm install --no-save playwright-core@1.60.0
npx playwright-core install chromium
node test.cjs
```

The test exercises the primary workflow and checks English, Spanish, persistence of the language preference and mobile layout. Set `CHROME` to use an installed Chromium executable.
