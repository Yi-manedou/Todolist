// ---------- Simple state & storage ----------
var STORAGE_KEY = "apple-todos-simple-v1";
var state = { items: [] };

function loadItems() {
  try {
    var raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}
function saveItems() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state.items));
}
function uid() {
  return "t" + Date.now().toString(36) + Math.random().toString(36).slice(2);
}

state.items = loadItems();

// ---------- DOM ----------
var formEl = document.getElementById("todo-form");
var inputEl = document.getElementById("newTodo");
var deadlineEl = document.getElementById("newDeadline");
var listEl = document.getElementById("list");
var countEl = document.getElementById("count");
var emptyEl = document.getElementById("empty");
var todayEl = document.getElementById("today-date");

// ---------- Helpers ----------
function formatDateTime(iso) {
  var d = new Date(iso);
  if (isNaN(d)) return "";
  return d.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatDateOnly(iso) {
  var d = new Date(iso);
  if (isNaN(d)) return "";
  return d.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function isOverdue(item) {
  if (item.done || !item.deadline) return false;
  var dl = new Date(item.deadline);
  if (isNaN(dl)) return false;
  var today = new Date();
  var dL = new Date(dl.getFullYear(), dl.getMonth(), dl.getDate());
  var tD = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  return dL < tD;
}

// ---------- Core actions ----------
function addTask(title, deadlineVal) {
  var t = title.trim();
  if (!t) return;
  var deadline = deadlineVal ? deadlineVal : "";
  state.items.push({
    id: uid(),
    title: t,
    done: false,
    status: "Not started",
    createdAt: new Date().toISOString(),
    deadline: deadline,
  });
  saveItems();
  render();
  inputEl.value = "";
  deadlineEl.value = "";
  inputEl.focus();
}

function toggleTask(id) {
  var i;
  for (i = 0; i < state.items.length; i++) {
    if (state.items[i].id === id) {
      state.items[i].done = !state.items[i].done;
      if (state.items[i].done) {
        state.items[i].status = "Completed";
      }
      break;
    }
  }
  saveItems();
  render();
}

function deleteTask(id) {
  var i;
  for (i = 0; i < state.items.length; i++) {
    if (state.items[i].id === id) {
      state.items.splice(i, 1);
      break;
    }
  }
  saveItems();
  render();
}

function editTask(id) {
  var i, item;
  for (i = 0; i < state.items.length; i++) {
    if (state.items[i].id === id) {
      item = state.items[i];
      break;
    }
  }
  if (!item) return;
  var updated = window.prompt("Edit task", item.title);
  if (updated === null) return;
  updated = updated.trim();
  if (!updated) {
    deleteTask(id);
    return;
  }
  item.title = updated;
  saveItems();
  render();
}

function updateStatus(id, value) {
  var i;
  for (i = 0; i < state.items.length; i++) {
    if (state.items[i].id === id) {
      state.items[i].status = value;
      if (value === "Completed") {
        state.items[i].done = true;
      }
      break;
    }
  }
  saveItems();
  render();
}

function updateDeadline(id, value) {
  var i;
  for (i = 0; i < state.items.length; i++) {
    if (state.items[i].id === id) {
      state.items[i].deadline = value || "";
      break;
    }
  }
  saveItems();
  render();
}

// ---------- Render ----------
function render() {
  listEl.innerHTML = "";
  if (state.items.length === 0) {
    emptyEl.style.display = "block";
  } else {
    emptyEl.style.display = "none";
  }

  for (var i = 0; i < state.items.length; i++) {
    var item = state.items[i];
    var li = document.createElement("li");
    li.className = "todo" + (item.done ? " todo--done" : "");
    li.setAttribute("data-id", item.id);

    // checkbox
    var ck = document.createElement("input");
    ck.type = "checkbox";
    ck.className = "todo__check";
    ck.checked = item.done;
    ck.setAttribute("data-action", "toggle");

    // main
    var main = document.createElement("div");
    main.className = "todo__main";

    var titleDiv = document.createElement("div");
    var titleSpan = document.createElement("span");
    titleSpan.className = "todo__title";
    titleSpan.textContent = item.title;
    titleDiv.appendChild(titleSpan);

    var meta = document.createElement("div");
    meta.className = "todo__meta";

    // status select
    var statusLabel = document.createElement("label");
    statusLabel.appendChild(document.createTextNode("Status "));
    var sel = document.createElement("select");
    sel.className = "todo__status-select";
    sel.setAttribute("data-action", "status");
    var statuses = ["Not started", "In progress", "Waiting", "Completed"];
    for (var j = 0; j < statuses.length; j++) {
      var opt = document.createElement("option");
      opt.value = statuses[j];
      opt.textContent = statuses[j];
      if (item.status === statuses[j]) opt.selected = true;
      sel.appendChild(opt);
    }
    statusLabel.appendChild(sel);

    var timeSpan = document.createElement("span");
    timeSpan.className = "todo__time";
    timeSpan.textContent = "Added " + formatDateTime(item.createdAt);

    var deadlineSpan = document.createElement("span");
    var overdue = isOverdue(item);
    deadlineSpan.className =
      "todo__deadline-label" +
      (overdue ? " todo__deadline-label--overdue" : "");
    var dlText = item.deadline ? formatDateOnly(item.deadline) : "None";
    deadlineSpan.textContent = "Due: " + dlText + (overdue ? " · Overdue" : "");

    meta.appendChild(statusLabel);
    meta.appendChild(timeSpan);
    meta.appendChild(deadlineSpan);

    var dlRow = document.createElement("div");
    dlRow.className = "todo__deadline-row";
    var dlLabel = document.createElement("label");
    dlLabel.appendChild(document.createTextNode("Deadline "));
    var dlInput = document.createElement("input");
    dlInput.type = "date";
    dlInput.className = "todo__deadline-input";
    dlInput.setAttribute("data-action", "deadline");
    if (item.deadline) dlInput.value = item.deadline;
    dlLabel.appendChild(dlInput);
    dlRow.appendChild(dlLabel);

    main.appendChild(titleDiv);
    main.appendChild(meta);
    main.appendChild(dlRow);

    // actions
    var actions = document.createElement("div");
    actions.className = "todo__actions";

    var editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.className = "todo__btn todo__btn--edit";
    editBtn.setAttribute("data-action", "edit");
    editBtn.innerHTML = "<span>✏️</span>";

    var delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "todo__btn todo__btn--delete";
    delBtn.setAttribute("data-action", "delete");
    delBtn.innerHTML = "<span>×</span>";

    actions.appendChild(editBtn);
    actions.appendChild(delBtn);

    li.appendChild(ck);
    li.appendChild(main);
    li.appendChild(actions);
    listEl.appendChild(li);
  }

  var active = 0;
  for (var k = 0; k < state.items.length; k++) {
    if (!state.items[k].done) active++;
  }
  var total = state.items.length;
  countEl.textContent = total ? active + "/" + total + " remaining" : "0 items";
}

// ---------- Event listeners ----------
formEl.addEventListener("submit", function (e) {
  e.preventDefault();
  addTask(inputEl.value, deadlineEl.value);
});

// single click handler for toggle / edit / delete
listEl.addEventListener("click", function (e) {
  var action = e.target.getAttribute("data-action");
  if (!action && e.target.parentNode) {
    action = e.target.parentNode.getAttribute("data-action");
    if (action) e.target = e.target.parentNode;
  }
  if (!action) return;

  // find li parent manually (no closest)
  var node = e.target;
  while (node && node.tagName !== "LI") {
    node = node.parentNode;
  }
  if (!node) return;
  var id = node.getAttribute("data-id");

  if (action === "toggle") toggleTask(id);
  else if (action === "edit") editTask(id);
  else if (action === "delete") deleteTask(id);
});

// change handler for status + deadline
listEl.addEventListener("change", function (e) {
  var action = e.target.getAttribute("data-action");
  if (!action) return;
  var node = e.target;
  while (node && node.tagName !== "LI") {
    node = node.parentNode;
  }
  if (!node) return;
  var id = node.getAttribute("data-id");

  if (action === "status") updateStatus(id, e.target.value);
  else if (action === "deadline") updateDeadline(id, e.target.value);
});

// ---------- Today label ----------
(function () {
  var now = new Date();
  todayEl.textContent = now.toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
})();

// ---------- Initial render ----------
render();
