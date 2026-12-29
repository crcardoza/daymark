const $ = (id) => document.getElementById(id);
const key = "daymark";
const host = /(^|\.)carlosrcardoza\.uk$/.test(location.hostname);
function preference() {
  return host
    ? document.cookie.split("; ").includes("cc_lang=es")
    : localStorage.getItem("cc_lang") === "es";
}
let es = preference();
const t = (en, sp) => (es ? sp : en);
const esc = (x) =>
  String(x)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const money = (n) =>
  new Intl.NumberFormat(es ? "es-US" : "en-US", {
    style: "currency",
    currency: "USD",
  }).format(n / 100);
const btn = (action, label, value = "", alt = false) =>
  `<button type="button" data-action="${action}" data-id="${esc(value)}" class="${alt ? "alt" : ""}">${label}</button>`;
const notice = (text) => ($("notice").textContent = text);
function show() {
  document.documentElement.lang = es ? "es" : "en";
  $("lang").textContent = t("Español", "English");
  $("tag").textContent = t("Task planner", "Agenda");
  $("intro").textContent = t(
    "Plan tasks and set browser reminders.",
    "Planifica tareas y activa recordatorios del navegador.",
  );
  $("note").textContent = t(
    "Portfolio demo · Use fictional data only.",
    "Demo del portafolio · Usa solo datos ficticios.",
  );
  notice("");
  const drafts = [...document.querySelectorAll("input,select")]
    .filter((e) => e.id && e.type !== "file")
    .map((e) => [e.id, e.value]);
  render();
  for (const [id, value] of drafts) if ($(id)) $(id).value = value;
}
$("lang").onclick = () => {
  es = !es;
  const lang = t("en", "es");
  if (host)
    document.cookie =
      "cc_lang=" +
      lang +
      "; Domain=carlosrcardoza.uk; Path=/; Max-Age=31536000; Secure; SameSite=Lax";
  else localStorage.setItem("cc_lang", lang);
  show();
};
window.addEventListener("focus", () => {
  if (es !== preference()) {
    es = preference();
    show();
  }
});
function failure() {
  notice(
    t(
      "Could not complete this action. Check inputs or try again later.",
      "No se pudo completar la acción. Revisa los datos o vuelve a intentarlo.",
    ),
  );
}
$("stage").addEventListener("click", async (e) => {
  const b = e.target.closest("[data-action]");
  if (!b) return;
  notice("");
  try {
    await action(b.dataset.action, b.dataset.id);
  } catch {
    failure();
  }
});
$("stage").addEventListener("submit", async (e) => {
  e.preventDefault();
  notice("");
  const b = e.target.querySelector("button:not([type=button])");
  if (b) b.disabled = true;
  try {
    await action(e.target.dataset.form, new FormData(e.target));
  } catch {
    failure();
  } finally {
    if (b) b.disabled = false;
  }
});
let tasks = JSON.parse(localStorage.getItem(key) || "[]");
function save() {
  localStorage.setItem(key, JSON.stringify(tasks));
  render();
}
function render() {
  $("stage").innerHTML =
    `<section><form data-form="create"><label class="control" for="task"><span>${t("Task","Tarea")}</span><input id="task" name="task" placeholder="${t("What needs doing?", "¿Qué falta por hacer?")}" maxlength="120" required></label><label class="control" for="due"><span>${t("Reminder · optional","Recordatorio · opcional")}</span><input id="due" type="datetime-local" name="due" aria-label="${t("Reminder", "Recordatorio")}"></label><button>${t("Add task", "Agregar tarea")}</button></form><p>${t("Reminders work while this page is open. Saved on this device.", "Los avisos funcionan con la página abierta. Datos guardados en este dispositivo.")}</p>${btn("notify", t("Enable notifications", "Activar notificaciones"), "", true)}</section>
 <section><h2>${tasks.filter((x) => x.done).length} ${t("completed", "completadas")}</h2><meter max="${tasks.length || 1}" value="${tasks.filter((x) => x.done).length}"></meter>
 ${tasks.map((x, i) => `<div class="line row"><div style="text-decoration:${x.done ? "line-through" : "none"}">${esc(x.task)}<p>${esc(x.due.replace("T", " "))} ${x.sent && !x.done ? t("Due", "Pendiente") : ""}</p></div><div>${btn("toggle", x.done ? t("Reopen", "Reabrir") : t("Done", "Listo"), i)} ${btn("remove", t("Remove", "Eliminar"), i, true)}</div></div>`).join("")}</section>`;
}
async function action(a, d) {
  if (a === "notify") {
    const allowed =
      "Notification" in window &&
      (await Notification.requestPermission()) === "granted";
    return notice(
      allowed
        ? t("Enabled", "Activadas")
        : t("In-page reminders only", "Solo avisos en la página"),
    );
  }
  if (a === "create") {
    const { task, due } = Object.fromEntries(d);
    if (!task.trim()) return;
    tasks.push({ task, due, done: false, sent: false });
  }
  if (a === "toggle") tasks[d].done = !tasks[d].done;
  if (a === "remove") tasks.splice(+d, 1);
  save();
}
setInterval(() => {
  for (const x of tasks)
    if (!x.done && !x.sent && x.due && new Date(x.due) <= new Date()) {
      x.sent = true;
      localStorage.setItem(key, JSON.stringify(tasks));
      notice("⏰ " + x.task);
      if ("Notification" in window && Notification.permission === "granted")
        try {
          new Notification(x.task);
        } catch {}
    }
}, 1500);
show();
