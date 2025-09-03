window.addEventListener("DOMContentLoaded", function () {
  const stored = localStorage.getItem("taskList");
  if (stored) {
    taskArray = JSON.parse(stored);
    taskArray.forEach((obj) =>
      createTaskItem(obj.id, obj.task, obj.time, obj.created, obj.done)
    );
  }
});

let currentTaskSpan = null;
let taskArray = [];

function createTaskItem(id, task, time, created) {
  const taskList = document.getElementById("taskList");
  const li = document.createElement("li");
  const taskSpan = document.createElement("span");
  const timeSpan = document.createElement("span");
  taskSpan.innerText = task;
  timeSpan.innerText = time;
  timeSpan.style.display = "none";

  taskList.appendChild(li);
  li.appendChild(taskSpan);
  li.appendChild(timeSpan);
  taskSpan.dataset.id = id;

  // D&Dで並び替え処理

  li.setAttribute("draggable", true);
  li.addEventListener("dragstart", function (e) {
    e.dataTransfer.setData("text/plain", id); //idで識別
  });
  li.addEventListener("dragover", function (e) {
    e.preventDefault(); //必須
  });

  li.addEventListener("drop", function (e) {
    e.preventDefault();
    const draggedId = parseInt(e.dataTransfer.getData("text/plain"));
    const draggedIndex = taskArray.findIndex((obj) => obj.id === draggedId);
    const targetIndex = taskArray.findIndex((obj) => obj.id === id);

    //順番入れ替え
    const [draggedItem] = taskArray.splice(draggedIndex, 1);
    taskArray.splice(targetIndex, 0, draggedItem);

    localStorage.setItem("taskList", JSON.stringify(taskArray));
    displayTaskList(); //再表示(createTaskItemを全部やり直す)
  });

  const now = Date.now();
  if (now - created > 7 * 24 * 60 * 60 * 1000) {
    taskSpan.style.color = "red";
  }

  const editBtn = document.createElement("button");
  editBtn.innerText = "編集";
  li.appendChild(editBtn);

  editBtn.addEventListener("click", function () {
    currentTaskSpan = taskSpan;
    document.getElementById("editTaskInput").value = taskSpan.innerText;
    document.getElementById("editModal").classList.remove("hidden");
  });

  const removeBtn = document.createElement("button");
  removeBtn.innerText = "削除";
  li.appendChild(removeBtn);
  removeBtn.addEventListener("click", function () {
    li.remove();
    taskArray = taskArray.filter((obj) => obj.id !== id);
    localStorage.setItem("taskList", JSON.stringify(taskArray));
  });

  const dateBtn = document.createElement("button");
  dateBtn.innerText = "日時表示";
  li.appendChild(dateBtn);
  dateBtn.addEventListener("click", function () {
    if (timeSpan.style.display == "none") {
      timeSpan.style.display = "block";
      dateBtn.innerText = "日時非表示";
    } else {
      timeSpan.style.display = "none";
      dateBtn.innerText = "日時表示";
    }
  });

  const doneBtn = document.createElement("button");
  doneBtn.innerText = "☐";
  doneBtn.classList.add("done-btn");
  li.appendChild(doneBtn);

  doneBtn.addEventListener("click", function () {
    const targetId = parseInt(taskSpan.dataset.id);
    const target = taskArray.find((obj) => obj.id === targetId);

    if (doneBtn.innerText == "☐") {
      doneBtn.innerText = "☑";
      taskSpan.style.textDecoration = "line-through";
      taskSpan.style.color = "gray";
      if (target) target.done = true;
    } else {
      doneBtn.innerText = "☐";
      taskSpan.style.textDecoration = "none";
      taskSpan.style.color = "black";
      if (target) target.done = false;
    }

    localStorage.setItem("taskList", JSON.stringify(taskArray));
  });
}

document.getElementById("addBtn").addEventListener("click", function () {
  const task = document.getElementById("taskInput").value.trim();
  const id = Date.now();
  const created = Date.now();
  const now = new Date();
  const formatted = `${now.getFullYear()}/${
    now.getMonth() + 1
  }/${now.getDate()} ${now.getHours()}:${now.getMinutes()}`; //日時取得

  if (task.trim() === "") return;
  createTaskItem(id, task, formatted, created);
  const taskData = {
    id: id,
    task: task.trim(),
    created: created,
    time: formatted,
    done: false,
  };
  taskArray.push(taskData);
  console.log(taskArray);
  localStorage.setItem("taskList", JSON.stringify(taskArray));

  document.getElementById("taskInput").value = "";
});

document.getElementById("saveBtn").addEventListener("click", function () {
  const newTask = document.getElementById("editTaskInput").value;
  const taskId = parseInt(currentTaskSpan.dataset.id);
  if (newTask.trim() !== "") {
    currentTaskSpan.innerText = newTask;
    const target = taskArray.find((obj) => obj.id === taskId);

    if (target) {
      target.task = newTask;
    }
    localStorage.setItem("taskList", JSON.stringify(taskArray));
  }

  document.getElementById("editModal").classList.add("hidden");
});

document.getElementById("cancelBtn").addEventListener("click", function () {
  document.getElementById("editModal").classList.add("hidden");
});

function displayTaskList() {
  const taskList = document.getElementById("taskList");
  taskList.innerHTML = ""; //クリア
  taskArray.forEach((obj) => {
    createTaskItem(obj.id, obj.task, obj.time, obj.created, obj.done);
  });
}
