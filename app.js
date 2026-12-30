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

/* Bilingual form controls */
;(() => {
'use strict';
const tr=(en,es)=>document.documentElement.lang.startsWith('es')?es:en;
function node(tag,cls='',text=''){
  const result=document.createElement(tag);
  result.className=cls;
  result.textContent=text;
  return result;
}
function commit(field,value){
  if(field.value===value)return;
  field.value=value;
  for(const type of ['input','change'])field.dispatchEvent(new Event(type,{bubbles:true}));
}
function button(text,label,click){
  const btn=node('button','',text);
  btn.type='button';
  if(label)btn.setAttribute('aria-label',label);
  btn.onclick=click;
  return btn;
}
// Use the existing form field for validation, submission and manual keyboard entry.
const dateField = 'input:is([type=date],[type=datetime-local])';
const pad = value => String(value).padStart(2, '0');
const iso = d => [String(d.getFullYear()).padStart(4,'0'),pad(d.getMonth()+1),pad(d.getDate())].join('-');
function moveMonth(d, step) {
  const day = d.getDate();
  d.setDate(1);
  d.setMonth(d.getMonth()+step);
  d.setDate(Math.min(day, new Date(d.getFullYear(),d.getMonth()+1,0).getDate()));
}
function clock(panel, date, apply, save) {
  const box = node('div','cc-clock');
  const hour = numberField(tr('Hours','Horas'),0,23,date.getHours());
  const minute = numberField(tr('Minutes','Minutos'),0,59,date.getMinutes());
  box.append(node('span','',tr('Time · 24 h','Hora · 24 h')),hour,':',minute);
  panel.append(box);
  apply.onclick = () => {
    if(hour.reportValidity() && minute.reportValidity()) {
      date.setHours(hour.valueAsNumber,minute.valueAsNumber,0,0);
      save();
    }
  };
}
function numberField(label, min, max, value) {
  const input = node('input','cc-number');
  Object.assign(input,{type:'number',inputMode:'numeric',min,max,value:pad(value),required:true});
  input.setAttribute('aria-label',label);
  input.onfocus=()=>input.select();
  input.onchange=()=>{if(input.validity.valid)input.value=pad(input.valueAsNumber)};
  return input;
}
function calendar(field) {
  const timed=field.type==='datetime-local', today=new Date();
  const selected=field.value?new Date(field.value+(timed?'':'T12:00:00')):new Date();
  if(timed&&!field.value)selected.setMinutes(60,0,0);
  const locale=tr('en-US','es-ES'), weekStart=tr(0,1);
  const panel=node('dialog','cc-calendar');
  const label=timed?tr('Date and time','Fecha y hora'):tr('Choose date','Elegir fecha');
  panel.setAttribute('aria-label',label);
  const top=node('div','cc-top'), title=node('strong','',label);
  const close=button('×',tr('Cancel','Cancelar'),()=>panel.close());
  top.append(title,close);
  const bar=node('div','cc-bar'), month=node('strong');
  month.setAttribute('aria-live','polite');
  const year=numberField(tr('Year','Año'),1000,9999,selected.getFullYear());
  year.onchange=()=>{
    if(!year.validity.valid){year.value=selected.getFullYear();return}
    moveMonth(selected,(year.valueAsNumber-selected.getFullYear())*12);
    render();
  };
  function change(step) {
    moveMonth(selected,step);
    render();
  }
  const prev=button('‹',tr('Previous month','Mes anterior'),()=>change(-1));
  const next=button('›',tr('Next month','Mes siguiente'),()=>change(1));
  bar.append(prev,month,year,next);
  const grid=node('div','cc-grid');
  const week=node('div','cc-week');
  const names=tr(['Su','Mo','Tu','We','Th','Fr','Sa'],['Lu','Ma','Mi','Ju','Vi','Sá','Do']);
  names.forEach(name=>week.append(node('span','',name)));
  panel.append(top,bar,week,grid);
  const actions=node('div','cc-actions');
  const apply=button(tr('Apply','Aplicar'));
  const current=button(tr('Today','Hoy'),null,()=>{
    selected.setTime(today.getTime());
    if(timed)render(); else save();
  });
  actions.append(current);
  if(!field.required)actions.append(button(tr('Clear','Borrar'),null,()=>finish('')));
  if(timed){clock(panel,selected,apply,save);actions.append(apply)}
  panel.append(actions);
  function choose(day) {
    selected.setDate(day);
    if(!timed)save();
    else {render();focusDay()}
  }
  function focusDay(){grid.querySelector('[tabindex="0"]').focus({preventScroll:true})}
  function render() {
    const y=selected.getFullYear(),m=selected.getMonth();
    month.textContent=selected.toLocaleString(locale,{month:'long'});
    year.value=y;
    prev.disabled=y<=1000 && m===0;
    next.disabled=y>=9999 && m===11;
    grid.replaceChildren();
    const offset=(new Date(y,m,1).getDay()+7-weekStart)%7;
    const last=new Date(y,m+1,0).getDate();
    for(let i=1;i<=last;i++){
      const day=new Date(y,m,i,12);
      const item=button(i,day.toLocaleDateString(locale,{dateStyle:'full'}),()=>choose(i));
      if(i===1)item.style.gridColumnStart=offset+1;
      item.dataset.day=i;
      if(iso(day)===iso(today))item.setAttribute('aria-current','date');
      item.setAttribute('aria-pressed',i===selected.getDate());
      item.tabIndex=i===selected.getDate()?0:-1;
      grid.append(item);
    }
  }
  grid.onkeydown=e=>{
    const shifts={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7};
    const copy=new Date(selected);
    if(Object.hasOwn(shifts,e.key))copy.setDate(copy.getDate()+shifts[e.key]);
    else if(e.key==='PageUp'||e.key==='PageDown')moveMonth(copy,e.key==='PageUp'?-1:1);
    else return;
    e.preventDefault();
    if(copy.getFullYear()<1000||copy.getFullYear()>9999)return;
    selected.setTime(copy.getTime());render();focusDay();
  };
  function save() {
    finish(iso(selected)+(timed?'T'+pad(selected.getHours())+':'+pad(selected.getMinutes()):''));
  }
  function finish(value) {
    panel.close();
    commit(field,value);
  }
  panel.onclose=()=>{
    panel.remove();
    field.focus({preventScroll:true});
  };
  panel.onclick=e=>{
    if(e.target!==panel)return;
    const r=panel.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)panel.close();
  };
  render();
  document.body.append(panel);
  panel.showModal();focusDay();
}
function openDate(event) {
  const field=event.target;
  if(!field.matches(dateField)||field.disabled||field.readOnly)return;
  if(event.type==='keydown' && !['Enter',' ','F4'].includes(event.key) && !(event.altKey&&event.key==='ArrowDown'))return;
  event.preventDefault();
  calendar(field);
}
if(typeof HTMLDialogElement!=='undefined' && HTMLDialogElement.prototype.showModal){
  document.documentElement.classList.add('cc-dates');
  document.addEventListener('click',openDate,true);
  document.addEventListener('keydown',openDate,true);
}

})();
