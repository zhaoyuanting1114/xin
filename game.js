// ====== 游戏状态 ======
const state = {
  treasury: 50000,
  health: 100,
  fengyi: 0,
  quanshu: 0,
  cailue: 0,
  wupo: 0,
  minxin: 0,
  junli: 0,
  hour: 0,
  day: 1,
  season: "春",
  concubines: [],
  power: 0 // 玩家权力值
};

// ====== NPC ======
const npcs = [
  {name: "萧澜", role: "侍君", like: 50, loyal: 70, relation: "忠诚的侍君，冷淡"},
  {name: "顾寒", role: "将军", like: 30, loyal: 80, relation: "铁血将军，深知军事"},
  {name: "苏婉", role: "才人", like: 60, loyal: 50, relation: "温柔的才人，深得宠爱"},
  {name: "陆辰", role: "谋士", like: 40, loyal: 60, relation: "心机深沉，权谋专家"},
  {name: "谢无歌", role: "乐师", like: 70, loyal: 40, relation: "乐师，才艺非凡，魅力十足"},
  {name: "沈霖", role: "侍卫", like: 35, loyal: 85, relation: "勇猛的侍卫，忠诚但情感疏远"},
  {name: "容锦", role: "宰相", like: 20, loyal: 90, relation: "宰相，深受尊重，但有野心"},
  {name: "花辞", role: "舞姬", like: 80, loyal: 30, relation: "舞姬，才华出众，吸引不少人"},
  {name: "林逸", role: "王子", like: 0, loyal: 0, relation: "王子，英俊卓越，可加入后宫"}
];

// ====== 时辰 ======
const hours = ["寅时", "巳时", "午时", "申时", "酉时", "亥时"];

// ====== 事件池 ======
const events = {
  "寅时": [
    {id: "yin_01", story: "登基大典，百官齐集，众臣等待着你作出决策。", npc: "萧澜", 
     options: [
       {text: "微笑致辞，展现仁德（凤仪+20，民心+15）", eff: {fengyi: 20, minxin: 15}},
       {text: "冷峻肃然，彰显威仪（权术+20，武魄+10，民心-5）", eff: {quanshu: 20, wupo: 10, minxin: -5}},
       {text: "简洁发言，直入正题（才略+15，民心+5）", eff: {cailue: 15, minxin: 5}},
       {text: "沉默不语，展现权威（民心-20，权术+10）", eff: {minxin: -20, quanshu: 10}}
     ]},
    {id: "yin_02", story: "沈霖奏报：宫门卫兵紧张，是否加派？", npc: "沈霖", 
     options: [
       {text: "增派侍卫，严防不测（军力+20，民心-5）", eff: {junli: 20, minxin: -5}},
       {text: "维持原状，以安百姓（民心+20，军力-10）", eff: {minxin: 20, junli: -10}},
       {text: "派遣密探，观察动向（才略+10，民心+5）", eff: {cailue: 10, minxin: 5}},
       {text: "直接命令，减少浪费（武魄+10，忠诚-5）", eff: {wupo: 10, npcLoyal: {name: "沈霖", delta: -5}}}
     ]}
  ]
};

// ====== 渲染与逻辑 ======
function render() {
  const hourName = hours[state.hour];
  const pool = events[hourName];
  const ev = pool[Math.floor(Math.random() * pool.length)];

  document.getElementById("time").textContent = hourName + " · 第" + state.day + "日";
  document.getElementById("story").textContent = ev.story;

  const npcBox = document.getElementById("npcBox");
  if (ev.npc) {
    const npc = npcs.find(n => n.name === ev.npc);
    npcBox.textContent = `${npc.name}（${npc.role}） 好感:${npc.like} 忠诚:${npc.loyal}`;
  } else npcBox.textContent = "";

  const optBox = document.getElementById("options");
  optBox.innerHTML = "";
  ev.options.forEach(op => {
    const btn = document.createElement("button");
    btn.textContent = op.text;
    btn.onclick = () => { applyEffects(op.eff); nextHour(); };
    optBox.appendChild(btn);
  });
}

function applyEffects(eff) {
  for (let key in eff) {
    if (key === "npcLike") {
      const npc = npcs.find(n => n.name === eff.npcLike.name);
      npc.like += eff.npcLike.delta;
    } else if (key === "npcLoyal") {
      const npc = npcs.find(n => n.name === eff.npcLoyal.name);
      npc.loyal += eff.npcLoyal.delta;
    } else {
      state[key] += eff[key];
    }
  }
  updateStats();
}

function updateStats() {
  ["treasury", "health", "fengyi", "quanshu", "cailue", "wupo", "minxin", "junli"].forEach(id => {
    document.getElementById(id).textContent = state[id];
  });
}

function nextHour() {
  state.hour++;
  if (state.hour >= hours.length) { state.hour = 0; state.day++; }
  saveGame();
  render();
}

function saveGame() {
  localStorage.setItem("nvdiGame", JSON.stringify({ state, npcs }));
}

function loadGame() {
  const data = localStorage.getItem("nvdiGame");
  if (data) {
    const obj = JSON.parse(data);
    Object.assign(state, obj.state);
    obj.npcs.forEach((n, i) => Object.assign(npcs[i], n));
  }
}

loadGame();
updateStats();
render();
