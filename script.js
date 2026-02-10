document.addEventListener('DOMContentLoaded', () => {
    // --- Default Data ---
    const defaultNotes = [
        { id: 1, title: 'Biology: Cell Structure', subject: 'Science', content: 'Mitochondria is the powerhouse of the cell. Key components include nucleus, cytoplasm, and cell membrane.', date: new Date().toLocaleDateString() },
        { id: 2, title: 'Calculus: Derivatives', subject: 'Math', content: 'Chain rule is essential for composite functions. d/dx[f(g(x))] = f\'(g(x)) * g\'(x).', date: new Date(Date.now() - 86400000).toLocaleDateString() },
        { id: 3, title: 'World War II Timeline', subject: 'History', content: '1939: Invasion of Poland. 1941: Pearl Harbor. 1944: D-Day landings. 1945: End of war.', date: new Date(Date.now() - 259200000).toLocaleDateString() },
        { id: 4, title: 'React Hooks Cheatsheet', subject: 'Computing', content: 'useEffect: side effects. useState: state management. useRef: dom access. useContext: global state.', date: new Date(Date.now() - 604800000).toLocaleDateString() }
    ];

    const defaultTasks = [
        { id: 101, title: 'Algebra Worksheet', subject: 'Math', dueDate: new Date(Date.now() + 86400000).toISOString(), status: 'todo', completed: false },
        { id: 102, title: 'Fix Navigation Bug', subject: 'Computing', dueDate: new Date(Date.now() + 172800000).toISOString(), status: 'todo', completed: false },
        { id: 103, title: 'Read "Hamlet" Act 1', subject: 'English', dueDate: new Date(Date.now() + 432000000).toISOString(), status: 'todo', completed: false },
        { id: 104, title: 'Lab Report: Titration', subject: 'Science', dueDate: new Date().toISOString(), status: 'progress', completed: false },
        { id: 105, title: 'Research Paper Outline', subject: 'History', dueDate: new Date(Date.now() + 259200000).toISOString(), status: 'progress', completed: false },
        { id: 106, title: 'Setup Project Repo', subject: 'Computing', dueDate: new Date(Date.now() - 86400000).toISOString(), status: 'done', completed: true },
        { id: 107, title: 'Calculus Quiz', subject: 'Math', dueDate: new Date(Date.now() - 172800000).toISOString(), status: 'done', completed: true }
    ];

    // --- State Management ---
    let notes = JSON.parse(localStorage.getItem('studentDashboardNotes'));
    let tasks = JSON.parse(localStorage.getItem('studentDashboardTasks'));

    // Initialize with defaults if empty
    if (!notes || notes.length === 0) {
        notes = defaultNotes;
        localStorage.setItem('studentDashboardNotes', JSON.stringify(notes));
    }
    if (!tasks || tasks.length === 0) {
        tasks = defaultTasks;
        localStorage.setItem('studentDashboardTasks', JSON.stringify(tasks));
    }

    // --- DOM Elements ---
    const sidebar = document.getElementById('sidebar');
    const sidebarToggle = document.getElementById('sidebarToggle');
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const navItems = document.querySelectorAll('.nav-item');

    // Modals
    const noteModal = document.getElementById('noteModal');
    const taskModal = document.getElementById('taskModal');
    const noteForm = document.getElementById('noteForm');
    const taskForm = document.getElementById('taskForm');
    const closeButtons = document.querySelectorAll('.close-modal, .close-modal-btn');

    // Stats Elements
    const totalNotesEl = document.querySelector('.stat-card:nth-child(1) .stat-value');
    const tasksDoneEl = document.querySelector('.stat-card:nth-child(2) .stat-value');
    const tasksPendingEl = document.querySelector('.stat-card:nth-child(3) .stat-value');

    // --- Initialization ---
    init();

    function init() {
        renderNotes();
        renderTasks();
        updateStats();
        setupEventListeners();
        initFooterQuotes();
        initTheme();
    }

    function setupEventListeners() {
        // Sidebar Toggle
        sidebarToggle.addEventListener('click', () => {
            sidebar.classList.toggle('collapsed');
            const icon = sidebarToggle.querySelector('i');
            icon.classList.toggle('ph-caret-left');
            icon.classList.toggle('ph-caret-right');
        });

        // Mobile Menu
        mobileMenuBtn.addEventListener('click', () => sidebar.classList.toggle('open'));

        // View Navigation
        navItems.forEach(item => {
            item.addEventListener('click', function (e) {
                e.preventDefault();
                const targetId = this.getAttribute('data-target');
                if (!targetId) return;

                navItems.forEach(nav => nav.classList.remove('active'));
                this.classList.add('active');

                document.querySelectorAll('.view-section').forEach(view => {
                    view.classList.remove('active');
                });

                const targetView = document.getElementById(targetId);
                if (targetView) targetView.classList.add('active');

                if (window.innerWidth <= 768) sidebar.classList.remove('open');
            });
        });

        // Modal Triggers
        document.querySelector('#notes .primary-btn').addEventListener('click', () => {
            // Ensure the form is cleared for creating a new note
            noteForm.reset();
            document.getElementById('noteId').value = '';
            openModal(noteModal);
        });
        document.querySelector('#tasks .primary-btn').addEventListener('click', () => openModal(taskModal));
        document.querySelector('.upcoming-tasks .add-btn').addEventListener('click', () => openModal(taskModal)); // Dashboard add btn

        // Close Modals
        closeButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                closeModal(noteModal);
                closeModal(taskModal);
            });
        });

        // Note Form Submit
        noteForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const id = document.getElementById('noteId').value;
            const noteData = {
                id: id ? parseInt(id) : Date.now(),
                title: document.getElementById('noteTitle').value,
                subject: document.getElementById('noteSubject').value,
                content: document.getElementById('noteContent').value,
                date: new Date().toLocaleDateString()
            };

            if (id) {
                const index = notes.findIndex(n => n.id === parseInt(id));
                if (index !== -1) notes[index] = noteData;
            } else {
                notes.unshift(noteData);
            }

            saveData();
            renderNotes();
            updateStats();
            closeModal(noteModal);
            noteForm.reset();
            document.getElementById('noteId').value = '';
        });

        // Task Form Submit
        taskForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const id = document.getElementById('taskId').value;
            const taskData = {
                id: id ? parseInt(id) : Date.now(),
                title: document.getElementById('taskTitle').value,
                subject: document.getElementById('taskSubject').value,
                dueDate: document.getElementById('taskDate').value,
                status: document.getElementById('taskStatus').value,
                completed: document.getElementById('taskStatus').value === 'done'
            };

            if (id) {
                const index = tasks.findIndex(t => t.id === parseInt(id));
                if (index !== -1) tasks[index] = taskData;
            } else {
                tasks.push(taskData);
            }

            saveData();
            renderTasks();
            updateStats();
            closeModal(taskModal);
            taskForm.reset();
            document.getElementById('taskId').value = '';
        });
        // Mock Settings Save
        const settingsSaveBtn = document.querySelector('#settings .primary-btn');
        if (settingsSaveBtn) {
            settingsSaveBtn.addEventListener('click', function () {
                const originalText = this.innerText;
                this.innerText = 'Saved!';
                this.style.backgroundColor = 'var(--green-text)';
                setTimeout(() => {
                    this.innerText = originalText;
                    this.style.backgroundColor = '';
                }, 2000);
            });
        }
    }

    // --- Footer Quotes ---
    function initFooterQuotes() {
        const quotes = [
            '"Focus. Learn. Grow."',
            '"Consistency is key."',
            '"Small steps, big results."',
            '"Believe in yourself."',
            '"Your potential is endless."',
            '"Study hard, dream big."',
            '"Make today count."',
            '"Progress, not perfection."',
            '"The best time to start is now."'
        ];

        const quoteEl = document.querySelector('.motivation-quote');
        if (!quoteEl) return;

        // Random initial quote
        quoteEl.textContent = quotes[Math.floor(Math.random() * quotes.length)];

        // Rotate every 10 seconds
        setInterval(() => {
            // Simple fade out/in effect
            quoteEl.style.opacity = '0';
            setTimeout(() => {
                const randomQuote = quotes[Math.floor(Math.random() * quotes.length)];
                quoteEl.textContent = randomQuote;
                quoteEl.style.opacity = '1';
            }, 500); // Wait for fade out
        }, 10000);

        // Ensure transition property exists
        quoteEl.style.transition = 'opacity 0.5s ease';
    }

    // --- Theme Management ---
    function initTheme() {
        const themeSelect = document.getElementById('themeSelect');
        const savedTheme = localStorage.getItem('theme') || 'light';

        // Apply saved theme
        document.body.setAttribute('data-theme', savedTheme);

        // Update select value if it exists
        if (themeSelect) {
            themeSelect.value = savedTheme;

            // Listen for changes
            themeSelect.addEventListener('change', (e) => {
                const newTheme = e.target.value;
                document.body.setAttribute('data-theme', newTheme);
                localStorage.setItem('theme', newTheme);
            });
        }
    }

    // --- Data Management ---
    function saveData() {
        localStorage.setItem('studentDashboardNotes', JSON.stringify(notes));
        localStorage.setItem('studentDashboardTasks', JSON.stringify(tasks));
    }

    function updateStats() {
        totalNotesEl.textContent = notes.length;
        tasksDoneEl.textContent = tasks.filter(t => t.status === 'done').length;
        tasksPendingEl.textContent = tasks.filter(t => t.status !== 'done').length;

        // Render Recent Notes on Dashboard
        const recentNotesContainer = document.querySelector('.recent-notes .list-container');
        recentNotesContainer.innerHTML = '';
        notes.slice(0, 3).forEach(note => {
            const el = document.createElement('div');
            el.className = 'list-item';
            el.innerHTML = `
                <div class="item-icon file"><i class="ph ph-file-text"></i></div>
                <div class="item-details">
                    <h3>${note.title}</h3>
                    <span class="item-date">${note.date}</span>
                </div>
            `;
            recentNotesContainer.appendChild(el);
        });

        // Render Upcoming Tasks on Dashboard
        const upcomingTasksContainer = document.querySelector('.upcoming-tasks .list-container');
        upcomingTasksContainer.innerHTML = '';
        const pendingTasks = tasks.filter(t => t.status !== 'done').slice(0, 3);

        pendingTasks.forEach(task => {
            const el = document.createElement('div');
            el.className = 'list-item task';
            el.innerHTML = `
                <div class="checkbox" onclick="toggleTaskStatus(${task.id})"></div>
                <div class="item-details">
                    <h3>${task.title}</h3>
                    <span class="item-date">${formatDate(task.dueDate)}</span>
                </div>
            `;
            upcomingTasksContainer.appendChild(el);
        });
    }

    // --- Notes Logic ---
    function renderNotes() {
        const notesGrid = document.querySelector('.notes-grid');
        notesGrid.innerHTML = '';

        notes.forEach(note => {
            const el = document.createElement('div');
            el.className = 'note-card';
            el.innerHTML = `
                <div class="note-header">
                    <span class="tag ${getSubjectClass(note.subject)}">${note.subject}</span>
                    <button class="icon-btn-sm" onclick="deleteNote(${note.id}, event)"><i class="ph ph-trash"></i></button>
                </div>
                <h3>${note.title}</h3>
                <p class="note-preview">${note.content}</p>
                <span class="note-date">${note.date}</span>
            `;
            el.addEventListener('click', (e) => {
                if (!e.target.closest('.icon-btn-sm')) editNote(note.id);
            });
            notesGrid.appendChild(el);
        });
    }

    window.deleteNote = (id, event) => {
        event.stopPropagation();
        if (confirm('Delete this note?')) {
            notes = notes.filter(n => n.id !== id);
            saveData();
            renderNotes();
            updateStats();
        }
    };

    function editNote(id) {
        const note = notes.find(n => n.id === id);
        if (!note) return;

        document.getElementById('noteId').value = note.id;
        document.getElementById('noteTitle').value = note.title;
        document.getElementById('noteSubject').value = note.subject;
        document.getElementById('noteContent').value = note.content;

        openModal(noteModal);
    }

    // --- Tasks Logic ---
    function renderTasks() {
        const columns = {
            todo: document.querySelector('.kanban-column:nth-child(1)'),
            progress: document.querySelector('.kanban-column:nth-child(2)'),
            done: document.querySelector('.kanban-column:nth-child(3)')
        };

        // Clear existing items (keep headers)
        Object.values(columns).forEach(col => {
            const header = col.querySelector('.column-header');
            col.innerHTML = '';
            col.appendChild(header);
        });

        // Update counts
        columns.todo.querySelector('.count').textContent = tasks.filter(t => t.status === 'todo').length;
        columns.progress.querySelector('.count').textContent = tasks.filter(t => t.status === 'progress').length;
        columns.done.querySelector('.count').textContent = tasks.filter(t => t.status === 'done').length;

        tasks.forEach(task => {
            const el = document.createElement('div');
            el.className = `task-card ${task.status === 'done' ? 'completed' : ''}`;
            el.draggable = true;
            el.innerHTML = `
                <div style="display:flex; justify-content:space-between;">
                    <span class="tag ${getSubjectClass(task.subject)}">${task.subject}</span>
                    <div style="display:flex; gap:0.5rem;">
                         <i class="ph ph-pencil" onclick="editTask(${task.id}, event)" style="cursor:pointer; font-size:1rem; color:var(--text-secondary)"></i>
                        <i class="ph ph-trash" onclick="deleteTask(${task.id}, event)" style="cursor:pointer; font-size:1rem; color:var(--danger-color)"></i>
                    </div>
                </div>
                <h4>${task.title}</h4>
                <div class="task-meta">
                    <span><i class="ph ph-calendar"></i> ${formatDate(task.dueDate)}</span>
                </div>
            `;

            // Drag and Drop (Simple implementation)
            el.addEventListener('dragstart', (e) => {
                e.dataTransfer.setData('text/plain', task.id);
            });

            const col = columns[task.status];
            if (col) col.appendChild(el);
        });

        // Setup Drop Zones
        Object.keys(columns).forEach(status => {
            const col = columns[status];
            col.addEventListener('dragover', e => e.preventDefault());
            col.addEventListener('drop', e => {
                e.preventDefault();
                const id = parseInt(e.dataTransfer.getData('text/plain'));
                const taskIndex = tasks.findIndex(t => t.id === id);
                if (taskIndex !== -1) {
                    tasks[taskIndex].status = status;
                    saveData();
                    renderTasks();
                    updateStats();
                }
            });
        });
    }

    window.deleteTask = (id, event) => {
        event.stopPropagation();
        if (confirm('Delete this task?')) {
            tasks = tasks.filter(t => t.id !== id);
            saveData();
            renderTasks();
            updateStats();
        }
    };

    window.editTask = (id, event) => {
        event.stopPropagation();
        const task = tasks.find(t => t.id === id);
        if (!task) return;

        document.getElementById('taskId').value = task.id;
        document.getElementById('taskTitle').value = task.title;
        document.getElementById('taskSubject').value = task.subject;
        document.getElementById('taskDate').value = task.dueDate;
        document.getElementById('taskStatus').value = task.status;

        openModal(taskModal);
    };

    window.toggleTaskStatus = (id) => {
        const index = tasks.findIndex(t => t.id === id);
        if (index !== -1) {
            tasks[index].status = 'done';
            saveData();
            renderTasks();
            updateStats();
        }
    };

    // --- Helpers ---
    function openModal(modal) {
        modal.classList.add('active');
    }

    function closeModal(modal) {
        modal.classList.remove('active');
        // If closing the note modal, clear its form to avoid leftover data
        if (modal && modal.id === 'noteModal') {
            if (noteForm) noteForm.reset();
            const nid = document.getElementById('noteId');
            if (nid) nid.value = '';
        }
    }

    function getSubjectClass(subject) {
        const map = {
            'Science': 'science',
            'Math': 'math',
            'History': 'history',
            'Computing': 'coding',
            'English': 'english',
            'Other': 'science'
        };
        return map[subject] || 'science';
    }

    function formatDate(dateStr) {
        if (!dateStr) return 'No Date';
        const date = new Date(dateStr);
        return date.toLocaleDateString();
    }
});
