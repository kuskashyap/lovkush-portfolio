const $ = selector => document.querySelector(selector);
const el = (tag, cls = "", text = "") => {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text) node.textContent = text;
  return node;
};
const pad = number => String(number).padStart(2, "0");

if (portfolio.email) {
  $("#contactEmail").href = "mailto:" + portfolio.email;
  $("#contactEmail").textContent = portfolio.email;
}
if (portfolio.phone) {
  $("#contactPhone").href = "tel:" + portfolio.phone;
  $("#contactPhone").textContent = portfolio.phone;
}

$("#firstName").textContent = portfolio.name.split(" ")[0];
$("#wordmark").replaceChildren(document.createTextNode(portfolio.initials), el("span", "", "."));
$("#intro").textContent = portfolio.intro;
$("#copyright").textContent = "© " + new Date().getFullYear() + " " + portfolio.name;
$("#abilityName").textContent = portfolio.name;
$(".ability-monogram").replaceChildren(document.createTextNode(portfolio.initials), el("span", "", "."));
document.title = portfolio.name + " | Full Stack Developer";

function updateClock() {
  const now = new Date();
  $("#localTime").textContent = now.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  $("#localDate").textContent = now.toLocaleDateString([], { day: "numeric", month: "short", year: "numeric" });
}
updateClock();
setInterval(updateClock, 15000);

const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const rings = $(".rings");
for (let i = 0; i < 11; i++) rings.append(el("i"));
let roleIndex = 0;
function updateRole() {
  $("#roleText").textContent = portfolio.roles[roleIndex];
  $("#roleCount").textContent = pad(roleIndex + 1) + " / " + pad(portfolio.roles.length);
}
updateRole();
if (portfolio.roles.length > 1) {
  setInterval(() => {
    if (document.hidden) return;
    const face = $(".note-face");
    const pad = $(".notepad");
    let sheet = null;
    if (!reducedMotion.matches) {
      pad.querySelectorAll(".turning-sheet").forEach(old => old.remove());
      sheet = face.cloneNode(true);
      sheet.classList.add("turning-sheet");
      sheet.setAttribute("aria-hidden", "true");
      sheet.querySelectorAll("[id]").forEach(node => node.removeAttribute("id"));
      sheet.style.top = face.offsetTop + "px";
      sheet.style.height = face.offsetHeight + "px";
    }
    roleIndex = (roleIndex + 1) % portfolio.roles.length;
    updateRole();
    if (sheet) {
      pad.append(sheet);
      sheet.addEventListener("animationend", () => sheet.remove(), { once: true });
    }
  }, 3500);
}

$("#portraitToggle").addEventListener("click", () => {
  const button = $("#portraitToggle");
  const active = button.getAttribute("aria-pressed") !== "true";
  button.setAttribute("aria-pressed", String(active));
  button.classList.toggle("is-color", active);
});

function setTheme(dark) {
  document.body.classList.toggle("dark-theme", dark);
  $("#themeToggle").setAttribute("aria-label", dark ? "Switch to light theme" : "Switch to dark theme");
  try { localStorage.setItem("portfolio-theme", dark ? "dark" : "light"); } catch {}
}
try { setTheme(localStorage.getItem("portfolio-theme") === "dark"); } catch {}
$("#themeToggle").addEventListener("click", () => {
  const cord = $("#themeToggle");
  cord.classList.remove("pulled");
  void cord.offsetWidth;
  cord.classList.add("pulled");
  setTheme(!document.body.classList.contains("dark-theme"));
});

const menu = $("#menuToggle");
function closeMenu() {
  menu.setAttribute("aria-expanded", "false");
  $("#mainNav").classList.remove("open");
}
menu.addEventListener("click", () => {
  const open = menu.getAttribute("aria-expanded") !== "true";
  menu.setAttribute("aria-expanded", String(open));
  $("#mainNav").classList.toggle("open", open);
});
document.querySelectorAll("#mainNav a").forEach(link => link.addEventListener("click", closeMenu));
document.addEventListener("keydown", event => { if (event.key === "Escape") closeMenu(); });
$("#mobileTheme").addEventListener("click", () => {
  setTheme(!document.body.classList.contains("dark-theme"));
  closeMenu();
});

let activeDoor = null;
function closeDoor(restoreFocus = false) {
  const previous = activeDoor;
  const scene = $("#doorScene");
  scene.classList.remove("has-active", "detail-left", "detail-right");
  $("#doorPanel").hidden = true;
  if (previous) {
    previous.classList.remove("active");
    previous.setAttribute("aria-expanded", "false");
  }
  activeDoor = null;
  if (restoreFocus && previous) previous.focus();
}
function positionDetails(door, leftSide) {
  const scene = $("#doorScene");
  const bounds = scene.getBoundingClientRect();
  const rect = door.getBoundingClientRect();
  const space = leftSide ? rect.left - bounds.left : bounds.right - rect.right;
  const width = Math.min(230, Math.max(90, space - 28));
  const x = leftSide ? rect.left - bounds.left - width - 18 : rect.right - bounds.left + 18;
  scene.style.setProperty("--detail-x", Math.max(8, x) + "px");
  scene.style.setProperty("--detail-width", width + "px");
}
function previewDoor(door, skill, index) {
  if (activeDoor === door) return;
  if (activeDoor) {
    activeDoor.classList.remove("active");
    activeDoor.setAttribute("aria-expanded", "false");
  }
  activeDoor = door;
  door.classList.add("active");
  door.setAttribute("aria-expanded", "true");
  $("#doorIndex").textContent = "Skill " + pad(index + 1) + " / " + pad(portfolio.skills.length);
  $("#doorTitle").textContent = skill.title;
  $("#doorDescription").textContent = skill.description;
  $("#doorTools").replaceChildren(...skill.tools.map(tool => el("li", "", tool)));
  const scene = $("#doorScene");
  const leftSide = index < Math.ceil(portfolio.skills.length / 2);
  scene.classList.add("has-active");
  scene.classList.toggle("detail-left", leftSide);
  scene.classList.toggle("detail-right", !leftSide);
  positionDetails(door, leftSide);
  $("#doorPanel").hidden = false;
}
portfolio.skills.forEach((skill, index) => {
  const door = el("button", "door");
  door.type = "button";
  door.dataset.color = skill.color;
  door.dataset.skillId = skill.id;
  door.setAttribute("aria-label", "Explore " + skill.title);
  door.setAttribute("aria-expanded", "false");
  door.setAttribute("aria-controls", "doorPanel");
  const frame = el("span", "door-frame");
  const leaf = el("span", "door-leaf");
  leaf.append(el("span", "door-plaque", skill.title), el("span", "door-knob"), el("span", "door-key"));
  frame.append(leaf);
  door.append(frame);
  door.addEventListener("focus", () => {
    if (!transitioning && matchMedia("(hover:hover)").matches) previewDoor(door, skill, index);
  });
  door.addEventListener("click", () => {
    lastDoorRect = door.getBoundingClientRect();
    enterSkill(skill.id);
  });
  $("#doorRow").append(door);
});
$("#doorScene").addEventListener("pointermove", event => {
  if (event.pointerType !== "mouse" || transitioning) return;
  const door = event.target.closest(".door-row .door");
  if (!door) return;
  const index = portfolio.skills.findIndex(skill => skill.id === door.dataset.skillId);
  if (index >= 0) previewDoor(door, portfolio.skills[index], index);
});
$("#doorScene").addEventListener("pointerleave", event => {
  if (event.pointerType === "mouse" && !transitioning) closeDoor();
});
window.addEventListener("resize", () => {
  if (activeDoor) positionDetails(activeDoor, $("#doorScene").classList.contains("detail-left"));
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && activeDoor) closeDoor(true);
});

const timelineItems = portfolio.timeline.map((item, index) => {
  const row = el("article", "timeline-item");
  row.append(el("div", "kicker", item.date), el("h3", "", item.title), el("p", "", item.description));
  $("#timeline").append(row);
  row.dataset.index = index;
  return row;
});
function selectStory(index) {
  if (!portfolio.timeline[index]) return;
  $("#storyYear").textContent = portfolio.timeline[index].year || (portfolio.timeline[index].date === "Present" ? String(new Date().getFullYear()) : portfolio.timeline[index].date);
  $("#storyCount").textContent = pad(index + 1) + " / " + pad(portfolio.timeline.length);
  $("#storyBar").style.width = ((index + 1) / portfolio.timeline.length * 100) + "%";
}
selectStory(0);
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(entries => {
    entries.filter(entry => entry.isIntersecting).forEach(entry => selectStory(Number(entry.target.dataset.index)));
  }, { rootMargin: "-20% 0px -35% 0px" });
  timelineItems.forEach(item => observer.observe(item));
}

$("#abilityOpen").addEventListener("click", () => $("#abilityDialog").showModal());
portfolio.skills.forEach(skill => $("#abilitySkills").append(el("span", "", skill.title)));
portfolio.skills.forEach(skill => {
  const group = el("p", "ability-tool-group");
  group.append(el("strong", "", skill.title + " · "), document.createTextNode(skill.tools.join(", ")));
  $("#abilityTools").append(group);
});
$("#flipCard").addEventListener("click", () => {
  const flipped = $("#abilityBack").hidden;
  $("#abilityBack").hidden = !flipped;
  $(".ability-monogram").hidden = flipped;
  $("#abilitySkills").hidden = flipped;
  $("#flipCard").textContent = flipped ? "Flip back ↻" : "Flip card ↻";
});
const abilityCard = $("#abilityCard");
abilityCard.addEventListener("pointermove", event => {
  if (event.pointerType !== "mouse" || reducedMotion.matches) return;
  const rect = abilityCard.getBoundingClientRect();
  const x = (event.clientX - rect.left) / rect.width - .5;
  const y = (event.clientY - rect.top) / rect.height - .5;
  abilityCard.style.transform = "perspective(700px) rotateX(" + (-y * 9) + "deg) rotateY(" + (x * 9) + "deg)";
});
abilityCard.addEventListener("pointerleave", () => { abilityCard.style.transform = ""; });


document.querySelectorAll("dialog").forEach(dialog => {
  dialog.querySelector(".modal-close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
});

const questions = [
  { title: "What do you need?", key: "type", options: ["Website or web app", "Backend or API", "Full stack development", "Something else"] },
  { title: "What’s your budget for this project?", key: "budget" },
  { title: "When would you like to start?", key: "timeline", options: ["Within a month", "In 1 to 3 months", "I’m flexible", "Just exploring"] }
];
let step = 0;
let inquiry = {};
let currency = "INR";
const budgetRanges = {
  USD: ["Under $550", "$550 – $1,500", "$1,500 – $4,800", "$4,800 or more"],
  GBP: ["Under £450", "£450 – £1,200", "£1,200 – £3,800", "£3,800 or more"],
  INR: ["Under ₹45,000", "₹45,000 – ₹1.25 lakh", "₹1.25 – ₹4 lakh", "₹4 lakh or more"]
};
function saveStep() {
  if (step >= questions.length) {
    $("#stepContent").querySelectorAll("[name]").forEach(field => { inquiry[field.name] = field.value; });
  }
}
function renderStep() {
  const content = $("#stepContent");
  content.replaceChildren();
  $("#inquiryStatus").replaceChildren();
  $("#inquiryStatus").classList.remove("validation-error");
  $("#stepCount").textContent = (step + 1) + " of 4";
  $("#stepBar").style.width = ((step + 1) * 25) + "%";
  $("#stepBack").hidden = step === 0;
  const next = $("#stepNext");
  next.hidden = false;
  next.removeAttribute("disabled");
  next.setAttribute("aria-disabled", "false");
  next.replaceChildren(document.createTextNode(step === 3 ? "Prepare inquiry " : "Next "), el("span", "round-arrow", "→"));
  if (step < questions.length) {
    const question = questions[step];
    const heading = el("h3", "", question.title);
    heading.tabIndex = -1;
    content.append(heading);
    const renderedStep = step;
    if (question.key === "budget") {
      const picker = el("div", "currency-picker");
      picker.setAttribute("role", "group");
      picker.setAttribute("aria-label", "Budget currency");
      [["USD", "$"], ["GBP", "£"], ["INR", "₹"]].forEach(([code, symbol]) => {
        const button = el("button", "", code + " " + symbol);
        button.type = "button";
        button.setAttribute("aria-pressed", String(currency === code));
        button.addEventListener("click", () => {
          if (currency === code) return;
          currency = code;
          delete inquiry.budget;
          renderStep();
        });
        picker.append(button);
      });
      content.append(picker);
    }
    const options = question.key === "budget" ? budgetRanges[currency] : question.options;
    options.forEach(option => {
      const choice = el("button", "option option-choice");
      choice.type = "button";
      const indicator = el("span", "choice-indicator");
      indicator.setAttribute("aria-hidden", "true");
      choice.append(indicator, document.createTextNode(option));
      if (inquiry[question.key] === option) choice.classList.add("selected");
      choice.addEventListener("click", () => {
        if (step !== renderedStep) return;
        inquiry[question.key] = option;
        step = renderedStep + 1;
        renderStep();
        $("#stepContent h3")?.focus({ preventScroll: true });
      });
      content.append(choice);
    });
  } else {
    const heading = el("h3", "", "How can I reach you?");
    heading.tabIndex = -1;
    content.append(heading);
    [["name", "Your name", "text"], ["email", "Email address", "email"], ["project", "Project details", "textarea"]].forEach(([key, labelText, type]) => {
      const label = el("label", "field", labelText);
      const input = el(type === "textarea" ? "textarea" : "input");
      if (type !== "textarea") input.type = type;
      else input.rows = 3;
      input.name = key;
      input.required = true;
      input.value = inquiry[key] || "";
      label.append(input);
      content.append(label);
    });
  }
}
document.querySelectorAll("[data-inquiry]").forEach(button => button.addEventListener("click", () => {
  step = 0;
  inquiry = {};
  currency = "INR";
  renderStep();
  $("#inquiryDialog").showModal();
}));
$("#stepBack").addEventListener("click", () => {
  saveStep();
  if (step > 0) step--;
  renderStep();
});
$("#inquiryForm").addEventListener("submit", async event => {
  event.preventDefault();
  saveStep();
  if (step < questions.length) {
    const key = questions[step].key;
    if (!inquiry[key]) {
      $("#inquiryStatus").classList.add("validation-error");
      $("#inquiryStatus").textContent = key === "budget" ? "Choose a budget range." : "Pick the option closest to what you need.";
      return;
    }
    step++;
    renderStep();
    $("#stepContent h3")?.focus({ preventScroll: true });
    return;
  }
  const message = "Project inquiry from " + inquiry.name + "\nEmail: " + inquiry.email + "\nType: " + inquiry.type + "\nBudget: " + inquiry.budget + "\nTimeline: " + inquiry.timeline + "\n\n" + inquiry.project;
  const status = $("#inquiryStatus");
  if (portfolio.email) {
    location.href = "mailto:" + encodeURIComponent(portfolio.email) + "?subject=" + encodeURIComponent("Project inquiry") + "&body=" + encodeURIComponent(message);
    status.textContent = "Your email app should open with the inquiry ready to send.";
    return;
  }
  status.replaceChildren();
  try {
    await navigator.clipboard.writeText(message);
    status.textContent = "Inquiry copied. The portfolio owner can enable email in content.js.";
  } catch {
    status.textContent = "Copy your inquiry below.";
    const box = el("textarea");
    box.value = message;
    box.readOnly = true;
    box.rows = 5;
    status.append(box);
    box.select();
  }
});

// The URL records the open door so browser Back and shared links work.
const homeSections = [...document.querySelectorAll("[data-home-section]")];
const skillPage = $("#skillPage");
const transition = $("#doorTransition");
const colors = { blue: "#25364f", purple: "#49333f", green: "#707c68", orange: "#9b4b27" };
const skillById = id => portfolio.skills.find(skill => skill.id === id);
let currentSkill = null;
let transitioning = false;
let openedFromDoors = false;
let lastDoorRect = null;
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

function enterSkill(id) {
  if (!skillById(id) || transitioning) return;
  if (location.hash !== "#skills") history.replaceState(null, "", "#skills");
  openedFromDoors = true;
  location.hash = "door-" + id;
}

function paintSkill(skill) {
  const index = portfolio.skills.indexOf(skill);
  $("#skillPageIndex").textContent = "Skill " + pad(index + 1) + " / " + pad(portfolio.skills.length);
  $("#skillPageTitle").textContent = skill.title + " development";
  $("#skillPageDescription").textContent = skill.description;
  $("#skillPageTools").replaceChildren(...skill.tools.map(tool => el("span", "", tool)));
  const door = $("#skillPageDoor");
  door.style.setProperty("--door-color", colors[skill.color] || colors.blue);
  door.replaceChildren(el("span", "door-plaque", skill.title), el("span", "door-knob"), el("span", "door-key"));
  const list = $("#skillProjectList");
  list.replaceChildren();
  const relevant = portfolio.projects.filter(project => {
    if (skill.id === "tools") return true;
    const stack = (project.stack || []).map(tool => tool.toLowerCase());
    return skill.tools.some(tool => stack.includes(tool.toLowerCase()));
  });
  if (!relevant.length) list.append(el("p", "empty-projects", "Related projects will appear here as the portfolio grows."));
  relevant.forEach(project => {
    const link = el("a", "skill-project-link", project.title + " ↗");
    link.href = project.url || project.repository || "#skills";
    if (project.url || project.repository) {
      link.target = "_blank";
      link.rel = "noopener noreferrer";
    }
    list.append(link);
  });
}

function showSkill(skill) {
  paintSkill(skill);
  homeSections.forEach(section => { section.hidden = true; });
  skillPage.hidden = false;
  currentSkill = skill;
  window.scrollTo({ top: 0, behavior: "instant" });
}
function showHome(hash) {
  skillPage.hidden = true;
  homeSections.forEach(section => { section.hidden = false; });
  currentSkill = null;
  closeDoor();
  const target = document.getElementById(hash || "home");
  if (target) target.scrollIntoView({ behavior: "instant", block: "start" });
  else window.scrollTo({ top: 0, behavior: "instant" });
}

function makeSceneSnapshot(skill) {
  const scene = $("#doorScene");
  const bounds = scene.getBoundingClientRect();
  const original = [...scene.querySelectorAll(".door")].find(door => door.dataset.skillId === skill.id);
  if (!original) return null;
  const doorBounds = original.getBoundingClientRect();
  const snapshot = scene.cloneNode(true);
  snapshot.id = "doorSceneSnapshot";
  snapshot.className = "door-scene snapshot-scene";
  snapshot.removeAttribute("style");
  snapshot.setAttribute("aria-hidden", "true");
  snapshot.querySelectorAll("[id]").forEach(node => node.removeAttribute("id"));
  snapshot.querySelector(".door-panel")?.remove();
  snapshot.querySelectorAll(".door").forEach(door => {
    door.classList.remove("active");
    door.tabIndex = -1;
    door.classList.toggle("snapshot-selected", door.dataset.skillId === skill.id);
  });
  Object.assign(snapshot.style, {
    left: bounds.left + "px", top: bounds.top + "px",
    width: bounds.width + "px", height: bounds.height + "px",
    transformOrigin: (doorBounds.left - bounds.left + doorBounds.width / 2) + "px " +
      (doorBounds.top - bounds.top + doorBounds.height / 2) + "px"
  });
  return snapshot;
}

async function animatePortal(skill, entering, commit) {
  if (reducedMotion.matches) { commit(); return; }
  transition.className = "door-transition from-scene gallery-transition";
  transition.hidden = false;
  if (!entering) commit();
  const snapshot = makeSceneSnapshot(skill);
  if (!snapshot) {
    if (entering) commit();
    transition.hidden = true;
    return;
  }
  transition.append(snapshot);
  if (!entering) transition.classList.add("is-open", "is-zoomed");
  await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  transition.classList.add("visible");
  await wait(120);
  if (entering) {
    transition.classList.add("is-open");
    await wait(430);
    transition.classList.add("is-zoomed");
    await wait(650);
    commit();
  } else {
    transition.classList.remove("is-zoomed");
    await wait(650);
    transition.classList.remove("is-open");
    await wait(480);
  }
  transition.classList.remove("visible");
  await wait(190);
  transition.hidden = true;
  snapshot.remove();
  transition.className = "door-transition";
  lastDoorRect = null;
}

async function syncRoute(animate = true) {
  if (transitioning) return;
  const hash = decodeURIComponent(location.hash.slice(1));
  const next = hash.startsWith("door-") ? skillById(hash.slice(5)) : null;
  if (next?.id === currentSkill?.id) return;
  if (!next && !currentSkill) return;
  transitioning = true;
  try {
    if (next) {
      if (animate) await animatePortal(next, true, () => showSkill(next));
      else showSkill(next);
    } else {
      const previous = currentSkill;
      if (animate) await animatePortal(previous, false, () => showHome(hash));
      else showHome(hash);
    }
  } finally {
    transitioning = false;
    const latest = decodeURIComponent(location.hash.slice(1));
    const expected = currentSkill ? "door-" + currentSkill.id : null;
    if ((latest.startsWith("door-") && latest !== expected) || (!latest.startsWith("door-") && currentSkill)) syncRoute();
  }
}
$("#returnDoor").addEventListener("click", () => {
  if (transitioning) return;
  if (openedFromDoors) {
    openedFromDoors = false;
    history.back();
  } else location.hash = "skills";
});
window.addEventListener("hashchange", () => syncRoute());
if (location.hash === "#projects") {
  history.replaceState(null, "", "#skills");
  document.getElementById("skills").scrollIntoView();
}
syncRoute(false);
