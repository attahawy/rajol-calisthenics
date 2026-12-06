"use strict";

const number = new Intl.NumberFormat("ar-EG");
const byId = id => document.getElementById(id);
const filters = byId("filters");
const query = byId("query");
const dialog = byId("detail");
const catalog = new Map(exercises.map(exercise => [exercise.id, exercise]));
const photos = {
  push: ["push", "رياضي عند بداية الضغط الأرضي وذراعاه ممدودتان"],
  squat: ["squat", "رياضي في أسفل القرفصاء وذراعاه ممدودتان أمامه"],
  "pull-up": ["yard", "رياضي يمسك العارضة وذقنه أعلى منها"],
};
let trigger = null;

for (const filter of filters.querySelectorAll("select")) {
  for (const [value, label] of Object.entries(labels[filter.name])) {
    filter.add(new Option(label, value));
  }
}

function normalize(text) {
  return text.normalize("NFKD").toLowerCase().replace(/[\u064B-\u065F\u0670ـ]/g, "").replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").trim();
}

function illustration(exercise, frame) {
  return `<canvas class="art" data-exercise="${exercise.id}" data-frame="${frame}" width="640" height="320" aria-hidden="true"></canvas>`;
}

function draw(canvas) {
  const exercise = catalog.get(canvas.dataset.exercise);
  const frame = Number(canvas.dataset.frame);
  const [hx,hy,sx,sy,px,py,kx,ky,fx,fy,ex,ey,wx,wy] = exercise.poses[frame];
  const context = canvas.getContext("2d");
  context.scale(2, 2);
  context.translate(75, 10);
  context.lineCap = "round";
  context.lineJoin = "round";
  const line = (points, color, width) => {
    context.strokeStyle = color;
    context.lineWidth = width;
    context.beginPath();
    context.moveTo(...points[0]);
    for (const point of points.slice(1)) context.lineTo(...point);
    context.stroke();
  };
  for (let x = -75; x < 250; x += 16) line([[x,0],[x,150]], "#30362b", 1);
  for (let y = 6; y < 150; y += 16) line([[-75,y],[245,y]], "#30362b", 1);
  line([[-48,139],[218,139]], "#58614e", 1.4);

  const steel = "#829078";
  const ground = ["push", "plank", "bird-dog", "pike"].includes(exercise.id);
  const footTip = exercise.id === "calf" && frame ? [99,135] : [fx+10,fy+1];

  if (exercise.tool === "wall") line([[147,30],[147,139]], steel, 4);
  if (exercise.tool === "chair") {
    line([[27,136],[27,104],[67,104],[67,136]], steel, 4);
    line([[27,104],[27,69]], steel, 4);
  }
  if (["bar", "low"].includes(exercise.tool)) {
    const barY = exercise.tool === "bar" ? 35 : 46;
    line([[156,139],[156,barY],[51,barY]], steel, 4);
  }

  // Show the supporting limbs behind the moving limbs.
  const shadow = "#869079";
  if (exercise.id === "bird-dog") {
    line([[px,py],[60,134],[42,135]], shadow, 7);
    line([[sx,sy],[99,111],[98,135]], shadow, 6);
  } else if (exercise.id === "lunge" && frame) {
    line([[px,py],[63,134],[37,132],[32,137]], shadow, 8);
  } else {
    line([[px-1,py],[kx-6,ky],[fx-6,fy],[footTip[0]-6,footTip[1]]], shadow, 6);
    line([[sx-2,sy],[ex-5,ey],[wx-5,wy]], shadow, 5);
  }

  const active = "#f7bd58";
  const cream = "#e7ddc5";
  const torsoActive = exercise.muscle.includes("core") || exercise.muscle.includes("back");
  const legsActive = exercise.muscle.includes("legs") || exercise.muscle.includes("glutes") || exercise.muscle.includes("calves");
  line([[px,py],[sx,sy]], torsoActive ? active : cream, 17);
  line([[px,py],[kx,ky],[fx,fy]], legsActive ? active : cream, 8);
  if (exercise.id !== "bird-dog" || !frame) line([[fx,fy],footTip], cream, 5);
  line([[sx,sy],[ex,ey],[wx,wy]], exercise.muscle.includes("arms") || exercise.muscle.includes("shoulders") ? active : cream, 7);
  if (ground && wy === 135) line([[wx,wy],[wx+6,wy]], cream, 5);
  context.fillStyle = cream;
  context.beginPath();
  context.arc(hx, hy, 9, 0, 2 * Math.PI);
  context.fill();
}

function levelTag(exercise) {
  return `<span class="level ${exercise.level}">${labels.level[exercise.level]}</span>`;
}

function render() {
  const values = Object.fromEntries(new FormData(filters));
  const search = normalize(query.value);
  const results = exercises.filter(exercise => {
    const searchable = [exercise.title, exercise.english, exercise.intro, ...exercise.muscle.map(part => labels.muscle[part])].join(" ");
    return (!search || search.split(/\s+/).every(word => normalize(searchable).includes(word)))
      && (!values.level || exercise.level === values.level)
      && (!values.tool || exercise.tool === values.tool)
      && (!values.muscle || exercise.muscle.includes(values.muscle))
      && (!values.age || exercise.age.includes(values.age))
      && (!values.time || exercise.time <= Number(values.time));
  });
  byId("count").textContent = `النتائج ${number.format(results.length)} من ${number.format(exercises.length)}. المدة تقديرية لكل تمرين مع الراحة.`;
  byId("reset").hidden = !(search || Object.values(values).some(Boolean));
  byId("age-tip").hidden = !values.age;
  byId("age-tip").textContent = ageTips[values.age] ?? "";
  byId("cards").innerHTML = results.length ? results.map(exercise => `
    <article class="card">
      ${illustration(exercise, 1)}
      <div class="card-body">
        <div class="meta">${levelTag(exercise)}<span>${labels.tool[exercise.tool]}</span><span>·</span><span>${number.format(exercise.time)} د</span></div>
        <h3>${exercise.title}</h3>
        <p>${exercise.muscle.map(part => labels.muscle[part]).join("، ")}</p>
        <button data-open="${exercise.id}" aria-label="طريقة أداء ${exercise.title}">طريقة الأداء <span aria-hidden="true">←</span></button>
      </div>
    </article>`).join("") : '<p class="empty">لا توجد تمارين بهذه المواصفات. غيّر أحد خيارات التصفية أو امسحها.</p>';
  byId("cards").querySelectorAll("canvas").forEach(draw);
}

function exerciseLink(id) {
  return `<button data-open="${id}">${catalog.get(id).title}</button>`;
}

function openExercise(id) {
  const exercise = catalog.get(id);
  const photo = photos[id];
  const progression = [exercise.easier && `<span>أسهل · ${exerciseLink(exercise.easier)}</span>`, exercise.next && `<span>الخطوة التالية · ${exerciseLink(exercise.next)}</span>`].filter(Boolean);
  byId("detail-body").innerHTML = `
    <div class="meta">${levelTag(exercise)}<span>${labels.tool[exercise.tool]}</span><span>·</span><span>${number.format(exercise.time)} دقائق تقريبًا</span></div>
    <h2 id="detail-title">${exercise.title}</h2>
    <p>${exercise.intro}</p>
    <div class="steps-art">
      <figure>${illustration(exercise, 0)}<figcaption>${exercise.start ?? "وضع البداية"}</figcaption></figure>
      <figure>${illustration(exercise, 1)}<figcaption>${exercise.end ?? "نهاية الحركة"}</figcaption></figure>
    </div>
    <h3>طريقة الأداء</h3><ol>${exercise.steps.map(step => `<li>${step}</li>`).join("")}</ol>
    ${photo ? `<figure class="exercise-photo"><img src="assets/${photo[0]}.webp" alt="${photo[1]}" loading="lazy"><figcaption>صورة توضيحية مولّدة</figcaption></figure>` : ""}
    <p><strong>العضلات المستهدفة</strong> · ${exercise.muscle.map(part => labels.muscle[part]).join("، ")}</p>
    <p><strong>الفئات العمرية المقترحة</strong> · ${exercise.age.map(age => labels.age[age]).join("، ")}</p>
    <p><strong>ابدأ بـ</strong> ${exercise.dose}</p>
    <p class="age-tip"><strong>انتبه أثناء الأداء.</strong> ${exercise.cue}</p>
    ${progression.length ? `<div class="plan meta">${progression.join("")}</div>` : ""}`;
  dialog.querySelectorAll("canvas").forEach(draw);
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  dialog.querySelector(".dialog-close button").focus({ preventScroll: true });
}

byId("plans").innerHTML = programs.map(program => `
  <article class="plan"><div class="meta"><span class="level">${program.level}</span><span>${number.format(program.time)} دقيقة</span></div>
  <h3>${program.title}</h3><p>${program.rounds}</p>
  <ol>${program.moves.map(([id, reps]) => `<li>${exerciseLink(id)} · ${reps}</li>`).join("")}</ol></article>`).join("");

filters.addEventListener("change", render);
filters.addEventListener("submit", event => event.preventDefault());
query.addEventListener("input", render);
byId("reset").addEventListener("click", () => {
  filters.reset();
  query.value = "";
  render();
  query.focus();
});
document.addEventListener("click", event => {
  const button = event.target.closest("button[data-open]");
  if (!button) return;
  if (!dialog.open) trigger = button;
  openExercise(button.dataset.open);
});
dialog.addEventListener("close", () => trigger?.focus());
byId("total").textContent = number.format(exercises.length);
render();
