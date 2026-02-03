//GLOBAL STATE

// Main task list (data stored in LocalStorage in JSON format and in array of objects)
let tasks = [];

// Used while editing / deleting tasks
let editTaskId = null;
let deleteTaskId = null;

// DOM REFERENCES (variables for important HTML elements)

const taskList = document.getElementById("taskList");
const searchInput = document.getElementById("searchInput");

const addTaskBtn = document.getElementById("addTaskBtn");

const totalEl = document.getElementById("totalTasks");
const completedEl = document.getElementById("completedTasks");
const pendingEl = document.getElementById("pendingTasks");

const addModal = document.getElementById("addTaskModal");
const editModal = document.getElementById("editTaskModal");
const deleteModal = document.getElementById("deleteModal");

/* Add task form */
const taskForm = document.getElementById("taskForm");
const titleInput = document.getElementById("taskTitle");
const descInput = document.getElementById("taskDescription");
const priorityInput = document.getElementById("taskPriority");
const cancelAddBtn = document.getElementById("cancelTaskBtn");

/* Edit task form */
const editForm = document.getElementById("editTaskForm");
const editTitle = document.getElementById("editTaskTitle");
const editDesc = document.getElementById("editTaskDescription");
const editPriority = document.getElementById("editTaskPriority");
const cancelEditBtn = document.getElementById("cancelEditBtn");

/* Delete confirmation */
const confirmDeleteBtn = document.getElementById("confirmDeleteBtn");
const cancelDeleteBtn = document.getElementById("cancelDeleteBtn");

/* Filters */
const filterBtns = document.querySelectorAll(".filter-btn");
let currentFilter = "all";

// LOCAL STORAGE

// Save tasks to browser storage
function saveTasks() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

// Load tasks when app starts
function loadTasks() {
  const data = localStorage.getItem("tasks");
  tasks = data ? JSON.parse(data) : [];
}

// BASIC INPUT VALIDATION

function hasLetter(text) {
  return /[a-zA-Z]/.test(text);
}

function isValidTitle(title) {
  return title.length >= 3 && hasLetter(title);
}

function isValidDescription(desc) {
  if (!desc) return true;
  return desc.length >= 5 && hasLetter(desc);
}

// MODAL CONTROLS

function openModal(modal) {
  modal.classList.remove("modal-hidden");
  document.body.style.overflow = "hidden";
}

function closeModal(modal) {
  modal.classList.add("modal-hidden");
  document.body.style.overflow = "auto";
}

// UI RENDERING (READ)

// Display tasks on screen
function renderTasks(list) {
  taskList.innerHTML = "";

  if (list.length === 0) {
    taskList.innerHTML = "<p>No tasks found.</p>";
    return;
  }

  list.forEach(task => {
    const card = document.createElement("div");

    card.className = `
      task-card
      ${task.completed ? "completed" : ""}
      ${task.priority === "high" ? "high-border" : "low-border"}
    `;

    card.innerHTML = `
      <label>
        <input type="checkbox" data-id="${task.id}" ${task.completed ? "checked" : ""}>
        <div>
          <span class="task-title">${task.title}</span>
          ${task.description ? `<p class="task-desc">${task.description}</p>` : ""}
          <div class="priority-badge ${task.priority}">
            ${task.priority === "high" ? "High Priority" : "Low Priority"}
          </div>
        </div>
      </label>

      <div class="task-actions">
        <input type="button" value="Edit" class="edit-btn" data-id="${task.id}">
        <input type="button" value="Delete" class="delete-btn" data-id="${task.id}">
      </div>
    `;

    taskList.appendChild(card);
  });
}

// Update task counters
function updateStats(list = tasks) {
  totalEl.textContent = list.length;
  completedEl.textContent = list.filter(t => t.completed).length;
  pendingEl.textContent = list.filter(t => !t.completed).length;
}

// CRUD OPERATIONS

// CREATE
function addTask(task) {
  tasks.push(task);
  saveTasks();
}

// UPDATE
function updateTask(updatedTask) {
  tasks = tasks.map(t => (t.id === updatedTask.id ? updatedTask : t));
  saveTasks();
}

// DELETE
function removeTask(id) {
  tasks = tasks.filter(t => t.id !== id);
  saveTasks();
}

// UPDATE (completion toggle)
function toggleTask(id) {
  tasks = tasks.map(t =>
    t.id === id ? { ...t, completed: !t.completed } : t
  );
  saveTasks();
}

// FILTER + SEARCH LOGIC

function getFilteredTasks() {
  let list = [...tasks];

  if (currentFilter === "completed") {
    list = list.filter(t => t.completed);
  }

  if (currentFilter === "pending") {
    list = list.filter(t => !t.completed);
  }

  const text = searchInput.value.trim().toLowerCase();
  if (text) {
    list = list.filter(t => t.title.toLowerCase().includes(text));
  }

  return list;
}

// Central UI refresh function
function refreshUI() {
  const list = getFilteredTasks();
  renderTasks(list);
  updateStats(list);
}

// EVENT HANDLERS 

// ADD TASK
taskForm.addEventListener("submit", e => {
  e.preventDefault();

  const title = titleInput.value.trim();
  const desc = descInput.value.trim();

  if (!isValidTitle(title)) {
    return alert("Title must be at least 3 characters and contain letters.");
  }

  if (!isValidDescription(desc)) {
    return alert("Description must be at least 5 characters and contain letters.");
  }

  addTask({
    id: Date.now(),
    title,
    description: desc,
    priority: priorityInput.value,
    completed: false
  });

  taskForm.reset();
  closeModal(addModal);
  refreshUI();
});

// EDIT TASK
editForm.addEventListener("submit", e => {
  e.preventDefault();

  const title = editTitle.value.trim();
  const desc = editDesc.value.trim();

  if (!isValidTitle(title)) {
    return alert("Title must be at least 3 characters and contain letters.");
  }

  if (!isValidDescription(desc)) {
    return alert("Description must be at least 5 characters and contain letters.");
  }

  const task = tasks.find(t => t.id === editTaskId);
  if (!task) return;

  updateTask({
    ...task,
    title,
    description: desc,
    priority: editPriority.value
  });

  editTaskId = null;
  editForm.reset();
  closeModal(editModal);
  refreshUI();
});

// EDIT / DELETE (event delegation)
taskList.addEventListener("click", e => {
  const id = Number(e.target.dataset.id);

  if (e.target.classList.contains("edit-btn")) {
    const task = tasks.find(t => t.id === id);
    if (!task) return;

    editTaskId = id;
    editTitle.value = task.title;
    editDesc.value = task.description || "";
    editPriority.value = task.priority;

    openModal(editModal);
  }

  if (e.target.classList.contains("delete-btn")) {
    deleteTaskId = id;
    openModal(deleteModal);
  }
});

// MARK COMPLETE
taskList.addEventListener("change", e => {
  if (e.target.type === "checkbox") {
    toggleTask(Number(e.target.dataset.id));
    refreshUI();
  }
});

// FILTER BUTTONS
filterBtns.forEach(btn => {
  btn.addEventListener("click", () => {
    filterBtns.forEach(b => b.classList.remove("active"));
    btn.classList.add("active");

    currentFilter = btn.dataset.filter;
    refreshUI();
  });
});

// SEARCH
searchInput.addEventListener("input", refreshUI);


// MODAL BUTTONS 
addTaskBtn.addEventListener("click", () => openModal(addModal));
cancelAddBtn.addEventListener("click", () => closeModal(addModal));
cancelEditBtn.addEventListener("click", () => closeModal(editModal));

confirmDeleteBtn.addEventListener("click", () => {
  if (deleteTaskId !== null) {
    removeTask(deleteTaskId);
    deleteTaskId = null;
    refreshUI();
  }
  closeModal(deleteModal);
});

cancelDeleteBtn.addEventListener("click", () => closeModal(deleteModal));

// APP START

loadTasks();   // Load from LocalStorage
refreshUI();   // Render UI