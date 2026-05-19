const subjects=[
"Anatomy","Physiology","Biochemistry","Pathology",
"Microbiology","Pharmacology","FMT","PSM",
"Medicine","Surgery","Pediatrics","OBGY",
"Orthopedics","ENT","Ophthalmology",
"Dermatology","Psychiatry","Radiology","Anesthesia"
];

let currentSubject="Anatomy";

let db=JSON.parse(localStorage.getItem("neet_pg_pyq_db") || "{}");

subjects.forEach(s=>{
if(!db[s]) db[s]=[];
});

const subjectSelect=document.getElementById("subject");

subjectSelect.innerHTML=
subjects.map(s=>`<option>${s}</option>`).join("");

subjectSelect.value=currentSubject;

subjectSelect.addEventListener("change",e=>{
currentSubject=e.target.value;
renderAll();
});

function saveDB(){
localStorage.setItem("neet_pg_pyq_db",JSON.stringify(db));
}

function renderTabs(){

document.getElementById("tabs").innerHTML=
subjects.map(sub=>`
<div class="tab ${sub===currentSubject?"active-tab":""}"
onclick="switchSubject('${sub}')">
${sub}
</div>
`).join("");
}

function switchSubject(sub){
currentSubject=sub;
subjectSelect.value=sub;
renderAll();
}

function addQuestion(){

const question=document.getElementById("question").value.trim();

if(!question){
alert("Question cannot be empty");
return;
}

db[currentSubject].push({
id:Date.now(),
exam:document.getElementById("exam").value,
year:document.getElementById("year").value,
system:document.getElementById("system").value || "General System",
topic:document.getElementById("topic").value || "General Topic",
question
});

saveDB();

document.getElementById("question").value="";
document.getElementById("system").value="";
document.getElementById("topic").value="";

renderAll();
}

function deleteQuestion(id){

db[currentSubject]=db[currentSubject].filter(x=>x.id!==id);

saveDB();

renderAll();
}

function resetSubject(){

if(confirm("Delete all questions from "+currentSubject+" ?")){

db[currentSubject]=[];

saveDB();

renderAll();
}
}

function downloadSubjectJSON(){

const blob=new Blob(
[JSON.stringify(db[currentSubject],null,2)],
{type:"application/json"}
);

const a=document.createElement("a");

a.href=URL.createObjectURL(blob);

a.download=currentSubject+"_PYQ.json";

a.click();
}

function generatePDF(){
window.print();
}

let yearChart;
let topicChart;

function renderCharts(data){

const yearMap={};
const topicMap={};

data.forEach(x=>{
yearMap[x.year]=(yearMap[x.year]||0)+1;
topicMap[x.topic]=(topicMap[x.topic]||0)+1;
});

if(yearChart) yearChart.destroy();

yearChart=new Chart(document.getElementById("yearChart"),{
type:"bar",
data:{
labels:Object.keys(yearMap),
datasets:[{
label:"Questions",
data:Object.values(yearMap)
}]
}
});

if(topicChart) topicChart.destroy();

topicChart=new Chart(document.getElementById("topicChart"),{
type:"pie",
data:{
labels:Object.keys(topicMap),
datasets:[{
data:Object.values(topicMap)
}]
}
});
}

function renderRanking(data){

const topicCount={};

data.forEach(x=>{
topicCount[x.topic]=(topicCount[x.topic]||0)+1;
});

const sorted=Object.entries(topicCount)
.sort((a,b)=>b[1]-a[1]);

document.getElementById("ranking").innerHTML=
sorted.map((x,i)=>
`<div class="rank-item">
#${i+1} ${x[0]} — ${x[1]} Questions
</div>`
).join("") || "No Data";
}

function renderStats(data){

document.getElementById("stats").innerHTML=`
<div class="stat-item">
Questions: ${data.length}
</div>

<div class="stat-item">
Topics: ${new Set(data.map(x=>x.topic)).size}
</div>

<div class="stat-item">
Systems: ${new Set(data.map(x=>x.system)).size}
</div>
`;
}

function renderQuestions(data){

const grouped={};

data.forEach(x=>{

if(!grouped[x.system]) grouped[x.system]={};

if(!grouped[x.system][x.topic])
grouped[x.system][x.topic]=[];

grouped[x.system][x.topic].push(x);
});

let html="";

for(let system in grouped){

html+=`<div class="system-title">${system}</div>`;

for(let topic in grouped[system]){

html+=`
<div class="topic-card">
<div class="topic-header">${topic}</div>
`;

grouped[system][topic].forEach(q=>{

html+=`
<div class="question">

<button class="delete-btn"
onclick="deleteQuestion(${q.id})">
Delete
</button>

<div class="exam">
[${q.exam} • ${q.year}]
</div>

<div>${q.question}</div>

</div>
`;
});

html+=`</div>`;
}
}

document.getElementById("display").innerHTML=
html || `<div class="glass">No Questions Added Yet</div>`;
}

function renderAll(){

renderTabs();

document.getElementById("subjectBanner")
.innerText=currentSubject;

const data=db[currentSubject];

renderCharts(data);

renderRanking(data);

renderStats(data);

renderQuestions(data);
}

renderAll();
