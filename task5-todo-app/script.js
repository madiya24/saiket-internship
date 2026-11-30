// 1. State: the list of tasks (loaded from the browser if saved before)
let todos = JSON.parse(localStorage.getItem("todos")) || [];
let editingId = null;

// 2. Grab the HTML elements
const form = document.getElementById("todo-form");
const input = document.getElementById("todo-input");
const list = document.getElementById("todo-list");
const messageEl = document.getElementById("message");
const counterEl = document.getElementById("counter");

// 3. Save the list in the browser
function save() {
  localStorage.setItem("todos", JSON.stringify(todos));
}

// 4. Draw everything on the page
function render() {
  list.innerHTML = "";

  if (todos.length === 0) {
    const empty = document.createElement("li");
    empty.className = "empty";
    empty.textContent = "No tasks yet. Add one above!";
    list.appendChild(empty);
  }

  todos.forEach((todo) => list.appendChild(createItem(todo)));

  const remaining = todos.filter((todo) => !todo.done).length;
  counterEl.textContent = `${remaining} of ${todos.length} tasks left`;

  const editField = document.querySelector(".edit-input");
  if (editField) editField.focus();
}

// 5. Build one task row
function createItem(todo) {
  const li = document.createElement("li");
  li.className = "todo-item" + (todo.done ? " completed" : "");

  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.checked = todo.done;
  checkbox.addEventListener("change", () => toggleDone(todo.id));
  li.appendChild(checkbox);

  const actions = document.createElement("div");
  actions.className = "actions";

  if (todo.id === editingId) {
    // Edit mode: a text box with Save and Cancel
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
    saveBtn.className = "edit-btn";
    saveBtn.textContent = "Save";
    saveBtn.addEventListener("click", () => saveEdit(todo.id, editInput.value));

    const cancelBtn = document.createElement("button");
    cancelBtn.className = "delete-btn";
    cancelBtn.textContent = "Cancel";
    cancelBtn.addEventListener("click", cancelEdit);

    actions.append(saveBtn, cancelBtn);
  } else {
    // Normal mode: the text with Edit and Delete
    const text = document.createElement("span");
    text.className = "todo-text";
    text.textContent = todo.text;
    li.appendChild(text);

    const editBtn = document.createElement("button");
    editBtn.className = "edit-btn";
    editBtn.textContent = "Edit";
    editBtn.addEventListener("click", () => startEdit(todo.id));

    const deleteBtn = document.createElement("button");
    deleteBtn.className = "delete-btn";
    deleteBtn.textContent = "Delete";
    deleteBtn.addEventListener("click", () => deleteTodo(todo.id));

    actions.append(editBtn, deleteBtn);
  }

  li.appendChild(actions);
  return li;
}

// 6. Add a task
form.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = input.value.trim();

  if (text === "") {
    messageEl.textContent = "Please type a task first.";
    return;
  }

  messageEl.textContent = "";
  todos.push({ id: Date.now(), text: text, done: false });
  input.value = "";
  save();
  render();
});

// 7. Mark as completed / not completed
function toggleDone(id) {
  todos = todos.map((todo) =>
    todo.id === id ? { ...todo, done: !todo.done } : todo
  );
  save();
  render();
}

// 8. Delete a task
function deleteTodo(id) {
  todos = todos.filter((todo) => todo.id !== id);
  save();
  render();
}

// 9. Edit a task
function startEdit(id) {
  editingId = id;
  messageEl.textContent = "";
  render();
}

function saveEdit(id, newText) {
  const text = newText.trim();

  if (text === "") {
    messageEl.textContent = "A task cannot be empty.";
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

// 10. Show the list when the page loads
render();