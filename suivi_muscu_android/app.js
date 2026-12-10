const PROGRAM = {
 A: [
  ["Squat barre","3 × 4–6"],["Développé couché","4 × 4–6"],["Rowing barre","3 × 6–8"],
  ["Soulevé de terre roumain","2 × 6–8"],["Développé militaire","2 × 6–8"],
  ["Élévations latérales","2 × 12–15"],["Extension triceps poulie","2 × 10–12"],["Gainage","2 × 40–60 s"]
 ],
 B: [
  ["Soulevé de terre","2 × 3–5"],["Développé incliné haltères","3 × 6–10"],["Tractions / tirage vertical","4 × 6–10"],
  ["Presse à cuisses","3 × 8–12"],["Tirage horizontal poulie","3 × 8–12"],["Leg curl assis","3 × 10–12"],
  ["Oiseau machine / haltères","2 × 12–15"],["Curl biceps","2 × 10–12"],["Mollets debout","2 × 12–15"]
 ],
 C: [
  ["Développé convergent machine","3 × 8–12"],["Tirage vertical prise neutre","3 × 10–12"],
  ["Squat bulgare haltères","2 × 10–12 / jambe"],["Rowing poitrine appuyée","2 × 10–12"],
  ["Élévations latérales poulie","3 × 12–20"],["Curl incliné haltères","2 × 10–12"],
  ["Extension triceps au-dessus de la tête","2 × 10–12"],["Curl marteau","2 × 10–12"],
  ["Mollets machine","2 × 12–15"],["Relevés de genoux suspendu","2 × 12–15"]
 ]
};
const KEY = "suivi-muscu-v1";
let selected = "A";
let workouts = JSON.parse(localStorage.getItem(KEY) || "[]");
const $ = s => document.querySelector(s);
const today = new Date();
$("#sessionDate").value = `${today.getFullYear()}-${String(today.getMonth()+1).padStart(2,"0")}-${String(today.getDate()).padStart(2,"0")}`;

function renderExercises(){
 document.querySelectorAll(".tab").forEach(b=>b.classList.toggle("active",b.dataset.session===selected));
 $("#exerciseList").innerHTML = PROGRAM[selected].map(([name,target],i)=>{
  const sets = Number(target.match(/^\d+/)[0]);
  return `<div class="exercise"><div class="exercise-title"><strong>${name}</strong><span class="target">${target}</span></div>
   <div class="set-head"><span>SÉRIE</span><span>POIDS (KG)</span><span>RÉPÉTITIONS</span></div>
   ${Array.from({length:sets},(_,j)=>`<div class="set-row"><span class="set-num">${j+1}</span><input inputmode="decimal" type="number" min="0" step="0.5" placeholder="—" aria-label="${name}, poids série ${j+1}" data-ex="${i}" data-set="${j}" data-field="weight"><input inputmode="numeric" type="number" min="0" step="1" placeholder="—" aria-label="${name}, répétitions série ${j+1}" data-ex="${i}" data-set="${j}" data-field="reps"></div>`).join("")}
  </div>`;
 }).join("");
}
function persist(){localStorage.setItem(KEY,JSON.stringify(workouts));$("#saveStatus").textContent="● Enregistré";}
function saveWorkout(){
 const exercises = PROGRAM[selected].map(([name,target],i)=>{
  const sets = [...document.querySelectorAll(`[data-ex="${i}"]`)].reduce((acc,input)=>{
   const n=Number(input.dataset.set);acc[n] ||= {}; if(input.value!=="") acc[n][input.dataset.field]=Number(input.value);return acc;
  },[]);
  return {name,target,sets:sets.filter(s=>s && (s.weight!==undefined || s.reps!==undefined))};
 }).filter(e=>e.sets.length);
 if(!exercises.length){alert("Ajoute au moins un poids ou une répétition avant d'enregistrer.");return;}
 workouts.unshift({id:Date.now(),session:selected,date:$("#sessionDate").value,exercises});
 persist();renderHistory();alert("Séance enregistrée !");
}
function renderHistory(){
 $("#historyCount").textContent=`${workouts.length} séance${workouts.length>1?"s":""}`;
 if(!workouts.length){$("#historyList").innerHTML='<div class="empty">Aucune séance enregistrée pour le moment.<br>Ta première séance apparaîtra ici.</div>';return;}
 $("#historyList").innerHTML=workouts.map(w=>{
  const details=w.exercises.map(e=>`${e.name} : ${e.sets.map(s=>`${s.weight??"—"} kg × ${s.reps??"—"}`).join(" / ")}`).join("<br>");
  const date=w.date?new Date(w.date+"T12:00:00").toLocaleDateString("fr-FR"):"Date inconnue";
  return `<div class="history-item"><div class="history-top"><strong>Séance ${w.session}</strong><span>${date}</span></div><p class="history-detail">${details}</p><div class="history-actions"><button class="small-btn" data-delete="${w.id}">Supprimer</button></div></div>`;
 }).join("");
 document.querySelectorAll("[data-delete]").forEach(b=>b.addEventListener("click",()=>{
  if(confirm("Supprimer cette séance de l'historique ?")){workouts=workouts.filter(w=>w.id!==Number(b.dataset.delete));persist();renderHistory();}
 }));
}
document.querySelectorAll(".tab").forEach(b=>b.addEventListener("click",()=>{selected=b.dataset.session;renderExercises();}));
$("#saveWorkout").addEventListener("click",saveWorkout);
renderExercises();renderHistory();
if("serviceWorker" in navigator) window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
