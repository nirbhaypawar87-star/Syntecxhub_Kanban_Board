// =========================
// Get HTML Elements
// =========================

const taskInput = document.getElementById("taskInput");
const addTaskBtn = document.getElementById("addTaskBtn");

const todoTasks = document.getElementById("todoTasks");
const doingTasks = document.getElementById("doingTasks");
const doneTasks = document.getElementById("doneTasks");


// =========================
// Load Tasks from localStorage
// =========================

let tasks = JSON.parse(localStorage.getItem("kanbanTasks")) || [];


// =========================
// Save Tasks
// =========================

function saveTasks() {
    localStorage.setItem("kanbanTasks", JSON.stringify(tasks));
}


// =========================
// Display Tasks
// =========================

function renderTasks() {

    // Clear existing tasks
    todoTasks.innerHTML = "";
    doingTasks.innerHTML = "";
    doneTasks.innerHTML = "";

    // Create each task
    tasks.forEach(task => {

        const taskCard = document.createElement("div");

        taskCard.classList.add("task-card");

        taskCard.setAttribute("draggable", "true");

        taskCard.dataset.id = task.id;

        taskCard.innerHTML = `
            <div class="task-text">${task.text}</div>

            <button class="delete-btn" onclick="deleteTask(${task.id})">
                Delete
            </button>
        `;

        // Drag events
        taskCard.addEventListener("dragstart", dragStart);
        taskCard.addEventListener("dragend", dragEnd);

        // Put task in correct column
        if (task.status === "todo") {
            todoTasks.appendChild(taskCard);
        }

        else if (task.status === "doing") {
            doingTasks.appendChild(taskCard);
        }

        else if (task.status === "done") {
            doneTasks.appendChild(taskCard);
        }
    });

    updateTaskCounts();
}


// =========================
// Add New Task
// =========================

function addTask() {

    const text = taskInput.value.trim();

    // Don't add empty task
    if (text === "") {
        alert("Please enter a task!");
        return;
    }

    const newTask = {
        id: Date.now(),
        text: text,
        status: "todo"
    };

    tasks.push(newTask);

    saveTasks();

    renderTasks();

    taskInput.value = "";

    taskInput.focus();
}


// =========================
// Delete Task
// =========================

function deleteTask(id) {

    tasks = tasks.filter(task => task.id !== id);

    saveTasks();

    renderTasks();
}


// =========================
// Drag Start
// =========================

function dragStart(event) {

    event.currentTarget.classList.add("dragging");

    event.dataTransfer.setData(
        "text/plain",
        event.currentTarget.dataset.id
    );
}


// =========================
// Drag End
// =========================

function dragEnd(event) {

    event.currentTarget.classList.remove("dragging");
}


// =========================
// Drop Function
// =========================

function handleDrop(event, newStatus) {

    event.preventDefault();

    const taskId = Number(
        event.dataTransfer.getData("text/plain")
    );

    const task = tasks.find(task => task.id === taskId);

    if (task) {
        task.status = newStatus;
    }

    saveTasks();

    renderTasks();

    event.currentTarget.classList.remove("drag-over");
}


// =========================
// Allow Drop
// =========================

function allowDrop(event) {

    event.preventDefault();

    event.currentTarget.classList.add("drag-over");
}


// =========================
// Remove Drag Over Effect
// =========================

function removeDragOver(event) {

    event.currentTarget.classList.remove("drag-over");
}


// =========================
// Column Drag & Drop Events
// =========================

const columns = [
    {
        element: todoTasks,
        status: "todo"
    },
    {
        element: doingTasks,
        status: "doing"
    },
    {
        element: doneTasks,
        status: "done"
    }
];

columns.forEach(column => {

    column.element.addEventListener(
        "dragover",
        allowDrop
    );

    column.element.addEventListener(
        "dragleave",
        removeDragOver
    );

    column.element.addEventListener(
        "drop",
        event => handleDrop(event, column.status)
    );
});


// =========================
// Update Task Counts
// =========================

function updateTaskCounts() {

    const todoCount =
        tasks.filter(task => task.status === "todo").length;

    const doingCount =
        tasks.filter(task => task.status === "doing").length;

    const doneCount =
        tasks.filter(task => task.status === "done").length;


    document.querySelector("#todo .task-count").textContent =
        todoCount;

    document.querySelector("#doing .task-count").textContent =
        doingCount;

    document.querySelector("#done .task-count").textContent =
        doneCount;
}


// =========================
// Button Event
// =========================

addTaskBtn.addEventListener("click", addTask);


// =========================
// Enter Key Support
// =========================

taskInput.addEventListener("keypress", function(event) {

    if (event.key === "Enter") {
        addTask();
    }

});


// =========================
// Initial Render
// =========================

renderTasks();