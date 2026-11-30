// 1. State
let todos = JSON.parse(localStorage.getItem("todos")) || [];
let editingId = null;
let messageTimer;

// 2. Grab the HTML elements
const form = document.getElementById("todo-form");
const input = document.getElementById("todo-input");
const todoList = document.getElementById("todo-list");
const doneList = document.getElementById("done-list");
const messageEl = document.getElementById("message");
const subtitleEl = document.getElementById("subtitle");
const progressFill = document.getElementById("progress-fill");
const progressLabel = document.getElementById("progress-label");
const todoCount = document.getElementById("todo-count");
const doneCount = document.getElementById("done-count");
const clearBtn = document.getElementById("clear-btn");

// 3. Icons (small SVG drawings)
const editIcon =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>';
const deleteIcon =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/></svg>';

// 4. Save and messages
function save() {
  localStorage.setItem("todos", JSON.stringify(todos));
}

function showMessage(text, type = "error") {
  clearTimeout(messageTimer);
  messageEl.textContent = text;
  messageEl.className = "message " + type;

  if (type === "success") {
    messageTimer = setTimeout(() => {
      messageEl.textContent = "";
    }, 2500);
  }
}

// 5. Draw everything on the page
function render() {
  const active = todos.filter((todo) => !todo.done);
  const done = todos.filter((todo) => todo.done);

  todoList.innerHTML = "";
  doneList.innerHTML = "";

  if (active.length === 0) {
    const text =
      todos.length === 0
        ? "No tasks yet. Add your first one above!"
        : "All done! Nothing left to do. 🎉";
    todoList.appendChild(createEmpty(text));
  }
  active.forEach((todo) => todoList.appendChild(createItem(todo)));

  if (done.length === 0) {
    doneList.appendChild(createEmpty("Completed tasks will appear here."));
  }
  done.forEach((todo) => doneList.appendChild(createItem(todo)));

  // Counters, progress and the "Clear all" button
  todoCount.textContent = active.length;
  doneCount.textContent = done.length;
  clearBtn.classList.toggle("hidden", done.length === 0);

  subtitleEl.textContent =
    active.length === 0
      ? "You're all caught up!"
      : `${active.length} ${active.length === 1 ? "task" : "tasks"} left`;

  const percent =
    todos.length === 0 ? 0 : Math.round((done.length / todos.length) * 100);
  progressFill.style.width = `${percent}%`;
  progressLabel.textContent = `${percent}% complete`;

  const editField = document.querySelector(".edit-input");
  if (editField) editField.focus();
}

// 6. Build the "empty" message
function createEmpty(text) {
  const li = document.createElement("li");
  li.className = "empty";
  li.textContent = text;
  return li;
}

// 7. Build one task row
function createItem(todo) {
  const li = document.createElement("li");
  li.className = "todo-item" + (todo.done ? " completed" : "");

  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.checked = todo.done;
  checkbox.setAttribute("aria-label", "Mark task as completed");
  checkbox.addEventListener("change", () => toggleDone(todo.id));
  li.appendChild(checkbox);

  const actions = document.createElement("div");
  actions.className = "actions";

  if (todo.id === editingId) {
    // Edit mode
    const editInput = document.createElement("input");
    editInput.type = "text";
    editInput.className = "edit-input";
    editInput.value = todo.text;
    editInput.addEventListener("keydown", (event) => {
      if (event.key === "Enter") saveEdit(todo.id, editInput.value);
      if (event.key === "Escape") cancelEdit();
    });
    li.appendChild(editInput);

    const saveBtn = document.createElement("button");
    saveBtn.className = "btn-small primary";
    saveBtn.textContent = "Save";
    saveBtn.addEventListener("click", () => saveEdit(todo.id, editInput.value));

    const cancelBtn = document.createElement("button");
    cancelBtn.className = "btn-small ghost";
    cancelBtn.textContent = "Cancel";
    cancelBtn.addEventListener("click", cancelEdit);

    actions.append(saveBtn, cancelBtn);
  } else {
    // Normal mode
    const text = document.createElement("span");
    text.className = "todo-text";
    text.textContent = todo.text;
    li.appendChild(text);

    // Only unfinished tasks can be edited
    if (!todo.done) {
      const editBtn = document.createElement("button");
      editBtn.className = "icon-btn edit";
      editBtn.innerHTML = editIcon;
      editBtn.setAttribute("aria-label", "Edit task");
      editBtn.addEventListener("click", () => startEdit(todo.id));
      actions.appendChild(editBtn);
    }

    const deleteBtn = document.createElement("button");
    deleteBtn.className = "icon-btn delete";
    deleteBtn.innerHTML = deleteIcon;
    deleteBtn.setAttribute("aria-label", "Delete task");
    deleteBtn.addEventListener("click", () => deleteTodo(todo.id));
    actions.appendChild(deleteBtn);
  }

  li.appendChild(actions);
  return li;
}

// 8. Add a task
form.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = input.value.trim();

  if (text === "") {
    showMessage("Please type a task first.");
    return;
  }

  messageEl.textContent = "";
  todos.push({ id: Date.now(), text: text, done: false });
  input.value = "";
  save();
  render();
});

// 9. Mark as completed / not completed
function toggleDone(id) {
  todos = todos.map((todo) =>
    todo.id === id ? { ...todo, done: !todo.done } : todo
  );
  save();
  render();
}

// 10. Delete one task, or clear all completed
function deleteTodo(id) {
  todos = todos.filter((todo) => todo.id !== id);
  save();
  render();
  showMessage("Task deleted successfully.", "success");
}

clearBtn.addEventListener("click", () => {
  todos = todos.filter((todo) => !todo.done);
  save();
  render();
  showMessage("Completed tasks cleared.", "success");
});

// 11. Edit a task
function startEdit(id) {
  editingId = id;
  messageEl.textContent = "";
  render();
}

function saveEdit(id, newText) {
  const text = newText.trim();

  if (text === "") {
    showMessage("A task cannot be empty.");
    return;
  }

  messageEl.textContent = "";
  todos = todos.map((todo) =>
    todo.id === id ? { ...todo, text: text } : todo
  );
  editingId = null;
  save();
  render();
}

function cancelEdit() {
  editingId = null;
  messageEl.textContent = "";
  render();
}

// 12. Show the lists when the page loads
render();