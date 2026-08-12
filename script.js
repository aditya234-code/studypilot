const $ = id => document.getElementById(id);
const STORAGE = "studypilot_mvp";

function daysLeft(dateStr){
  const today = new Date(); today.setHours(0,0,0,0);
  const date = new Date(dateStr + "T00:00:00");
  return Math.max(1, Math.ceil((date-today)/86400000));
}

function makeTasks(subjects, hours){
  const blocks = Math.max(1, Math.floor(Number(hours)));
  const tasks = [];
  const slots = ["6:00–7:00 AM","10:00–11:00 AM","2:00–3:00 PM","5:00–6:00 PM","7:00–8:00 PM","9:00–10:00 PM"];
  for(let i=0;i<blocks;i++){
    tasks.push({
      id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()+i),
      name: subjects[i % subjects.length] + " — focused study",
      time: slots[i % slots.length],
      done:false
    });
  }
  tasks.push({
    id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()+99),
    name: "Quick revision + recall",
    time: "Last 20–30 min",
    done:false
  });
  return tasks;
}

function save(data){localStorage.setItem(STORAGE, JSON.stringify(data))}
function load(){try{return JSON.parse(localStorage.getItem(STORAGE))}catch{return null}}

function render(data){
  $("setupCard").classList.add("hidden");
  $("planCard").classList.remove("hidden");
  $("planTitle").textContent = data.examName;
  $("planMeta").textContent = `${data.subjects.join(", ")} • ${daysLeft(data.examDate)} day(s) left`;
  const tasks = $("tasks"); tasks.innerHTML = "";
  data.tasks.forEach(t=>{
    const row=document.createElement("div");
    row.className="task"+(t.done?" done":"");
    row.innerHTML=`<input type="checkbox" ${t.done?"checked":""} aria-label="Complete task">
      <span class="taskName">${t.name}</span><span class="taskTime">${t.time}</span>`;
    row.querySelector("input").addEventListener("change",e=>{
      t.done=e.target.checked; save(data); render(data);
    });
    tasks.appendChild(row);
  });
  const total=data.tasks.length, done=data.tasks.filter(x=>x.done).length;
  const pct=Math.round(done/total*100);
  $("progressPercent").textContent=pct+"%";
  $("progressBar").style.width=pct+"%";
}

$("createBtn").addEventListener("click",()=>{
  const examName=$("examName").value.trim();
  const examDate=$("examDate").value;
  const hours=$("hours").value;
  const subjects=$("subjects").value.split(",").map(x=>x.trim()).filter(Boolean);
  if(!examName || !examDate || !hours || !subjects.length){
    $("error").textContent="Please sab fields fill karo.";
    return;
  }
  if(new Date(examDate+"T00:00:00") < new Date(new Date().toDateString())){
    $("error").textContent="Exam date future mein choose karo.";
    return;
  }
  $("error").textContent="";
  const data={examName,examDate,hours,subjects,tasks:makeTasks(subjects,hours)};
  save(data); render(data);
});

$("resetBtn").addEventListener("click",()=>{
  localStorage.removeItem(STORAGE);
  $("planCard").classList.add("hidden");
  $("setupCard").classList.remove("hidden");
});

const existing=load();
if(existing) render(existing);
