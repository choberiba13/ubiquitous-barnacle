
/* =================================
   My Study Planner
   課題管理・カレンダー機能
================================= */

// HTML要素を取得
const taskForm = document.getElementById("taskForm");
const subjectInput = document.getElementById("subject");
const taskTitleInput = document.getElementById("taskTitle");
const taskRangeInput = document.getElementById("taskRange");

const taskList = document.getElementById("taskList");

const totalCount = document.getElementById("totalCount");
const remainingCount = document.getElementById("remainingCount");
const completedCount = document.getElementById("completedCount");

const monthYear = document.getElementById("monthYear");
const calendarDays = document.getElementById("calendarDays");
const selectedDateText = document.getElementById("selectedDateText");

const prevMonthButton = document.getElementById("prevMonth");
const nextMonthButton = document.getElementById("nextMonth");


// =================================
// 日付の設定
// =================================

function getTodayString() {
    const date = new Date();

    return [
        date.getFullYear(),
        String(date.getMonth() + 1).padStart(2, "0"),
        String(date.getDate()).padStart(2, "0")
    ].join("-");
}

function formatDate(year, month, day) {
    return [
        year,
        String(month + 1).padStart(2, "0"),
        String(day).padStart(2, "0")
    ].join("-");
}

const today = new Date();

let currentYear = today.getFullYear();
let currentMonth = today.getMonth();

let selectedDate = getTodayString();


// =================================
// データの読み込み
// =================================

let tasks = [];

try {
    const savedTasks = JSON.parse(
        localStorage.getItem("studyPlannerTasks")
    );

    if (Array.isArray(savedTasks)) {
        tasks = savedTasks;
    }
} catch (error) {
    console.error("課題データを読み込めませんでした。", error);
}

// 古いデータにも対応
tasks = tasks.map(task => ({
    ...task,
    subject: task.subject || "その他",
    range: task.range || "",
    date: task.date || getTodayString(),
    completed: Boolean(task.completed)
}));


// =================================
// データの保存
// =================================

function saveTasks() {
    localStorage.setItem(
        "studyPlannerTasks",
        JSON.stringify(tasks)
    );
}


// =================================
// 課題の追加
// =================================

taskForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const subject = subjectInput.value;
    const title = taskTitleInput.value.trim();
    const range = taskRangeInput.value.trim();

    if (!subject || !title) {
        return;
    }

    const newTask = {
        id: Date.now().toString() + Math.random().toString(36).slice(2),
        subject: subject,
        title: title,
        range: range,
        date: selectedDate,
        completed: false
    };

    tasks.push(newTask);

    saveTasks();
    renderAll();

    // 入力欄をリセット
    taskForm.reset();
});


// =================================
// 課題の完了・削除
// =================================

function toggleTask(id) {
    tasks = tasks.map(task => {
        if (task.id === id) {
            return {
                ...task,
                completed: !task.completed
            };
        }

        return task;
    });

    saveTasks();
    renderAll();
}

function deleteTask(id) {
    const confirmed = confirm("この課題を削除しますか？");

    if (!confirmed) {
        return;
    }

    tasks = tasks.filter(task => task.id !== id);

    saveTasks();
    renderAll();
}


// =================================
// 課題一覧の表示
// =================================

function renderTasks() {

    // 選択した日付の課題だけ取得
    const selectedTasks = tasks.filter(task => {
        return task.date === selectedDate;
    });

    taskList.innerHTML = "";

    // 課題がない場合
    if (selectedTasks.length === 0) {
        taskList.innerHTML = `
            <p class="empty-message">
                まだやることがありません。
            </p>
        `;

        return;
    }

    selectedTasks.forEach(task => {

        const taskItem = document.createElement("div");

        taskItem.className = "task-item";

        if (task.completed) {
            taskItem.classList.add("completed");
        }

        // チェックボックス
        const checkbox = document.createElement("input");

        checkbox.type = "checkbox";
        checkbox.className = "task-checkbox";
        checkbox.checked = task.completed;

        checkbox.addEventListener("change", function() {
            toggleTask(task.id);
        });

        // 課題の内容
        const content = document.createElement("div");

        content.className = "task-content";

        const subject = document.createElement("span");

        subject.className = "task-subject";
        subject.textContent = task.subject;

        const title = document.createElement("p");

        title.className = "task-title";
        title.textContent = task.title;

        content.appendChild(subject);
        content.appendChild(title);

        // 課題範囲
        if (task.range) {
            const range = document.createElement("p");

            range.className = "task-range";
            range.textContent = "範囲：" + task.range;

            content.appendChild(range);
        }

        // 削除ボタン
        const deleteButton = document.createElement("button");

        deleteButton.className = "delete-button";
        deleteButton.textContent = "削除";

        deleteButton.addEventListener("click", function() {
            deleteTask(task.id);
        });

        // 課題カードに追加
        taskItem.appendChild(checkbox);
        taskItem.appendChild(content);
        taskItem.appendChild(deleteButton);

        taskList.appendChild(taskItem);
    });
}


// =================================
// 課題数の表示
// =================================

function renderCounts() {

    const total = tasks.length;

    const completed = tasks.filter(task => {
        return task.completed;
    }).length;

    const remaining = total - completed;

    totalCount.textContent = total;
    remainingCount.textContent = remaining;
    completedCount.textContent = completed;
}


// =================================
// カレンダーの表示
// =================================

function renderCalendar() {

    // 年月の表示
    monthYear.textContent =
        `${currentYear}年 ${currentMonth + 1}月`;

    calendarDays.innerHTML = "";

    // 月の最初の曜日
    const firstDay = new Date(
        currentYear,
        currentMonth,
        1
    ).getDay();

    // 月の日数
    const lastDate = new Date(
        currentYear,
        currentMonth + 1,
        0
    ).getDate();

    // 前月の日数
    const previousMonthLastDate = new Date(
        currentYear,
        currentMonth,
        0
    ).getDate();

    // 42マス分の日付を作成
    for (let i = 0; i < 42; i++) {

        let day;
        let dateString;
        let isOtherMonth = false;

        if (i < firstDay) {

            // 前月の日付
            day = previousMonthLastDate - firstDay + i + 1;

            const previousMonth = new Date(
                currentYear,
                currentMonth - 1,
                day
            );

            dateString = formatDate(
                previousMonth.getFullYear(),
                previousMonth.getMonth(),
                previousMonth.getDate()
            );

            isOtherMonth = true;

        } else if (i >= firstDay + lastDate) {

            // 翌月の日付
            day = i - firstDay - lastDate + 1;

            const nextMonth = new Date(
                currentYear,
                currentMonth + 1,
                day
            );

            dateString = formatDate(
                nextMonth.getFullYear(),
                nextMonth.getMonth(),
                nextMonth.getDate()
            );

            isOtherMonth = true;

        } else {

            // 今月の日付
            day = i - firstDay + 1;

            dateString = formatDate(
                currentYear,
                currentMonth,
                day
            );
        }

        // 日付ボタン
        const button = document.createElement("button");

        button.textContent = day;

        if (isOtherMonth) {
            button.classList.add("other-month");
        }

        if (dateString === selectedDate) {
            button.classList.add("selected");
        }

        if (dateString === getTodayString()) {
            button.classList.add("today");
        }

        // 課題がある日に印を付ける
        const hasTask = tasks.some(task => {
            return task.date === dateString;
        });

        if (hasTask) {
            button.classList.add("has-task");
        }

        // 日付を選択
        button.addEventListener("click", function() {

            selectedDate = dateString;

            // 選択した日付の月にカレンダーを移動
            const parts = dateString.split("-").map(Number);

            currentYear = parts[0];
            currentMonth = parts[1] - 1;

            renderAll();
        });

        calendarDays.appendChild(button);
    }

    // 選択中の日付を表示
    const parts = selectedDate.split("-").map(Number);

    selectedDateText.textContent =
        `${parts[0]}年${parts[1]}月${parts[2]}日`;
}


// =================================
// 月の切り替え
// =================================

prevMonthButton.addEventListener("click", function() {

    currentMonth--;

    if (currentMonth < 0) {
        currentMonth = 11;
        currentYear--;
    }

    renderCalendar();
});

nextMonthButton.addEventListener("click", function() {

    currentMonth++;

    if (currentMonth > 11) {
        currentMonth = 0;
        currentYear++;
    }

    renderCalendar();
});


// =================================
// すべての画面を更新
// =================================

function renderAll() {
    renderCalendar();
    renderTasks();
    renderCounts();
}


// =================================
// 最初の画面を表示
// =================================

renderAll();
