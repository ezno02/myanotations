document.addEventListener('DOMContentLoaded', () => {
    const homeScreen = document.getElementById('home-screen');
    const selectTypeScreen = document.getElementById('select-type-screen');
    const editTaskScreen = document.getElementById('edit-task-screen');
    const editNotesScreen = document.getElementById('edit-notes-screen');
    const addBtn = document.getElementById('add-btn');
    const taskListOption = document.getElementById('task-list-option');
    const notesListOption = document.getElementById('notes-list-option');
    const cardsContainer = document.getElementById('cards-container');

    const taskTitleInput = document.getElementById('task-title-input');
    const taskListItems = document.getElementById('task-list-items');
    const addTaskInput = document.getElementById('add-task-input');
    const taskBackBtn = document.getElementById('task-back-btn');
    const taskDeleteBtn = document.getElementById('task-delete-btn');

    const notesTitleInput = document.getElementById('notes-title-input');
    const notesTextarea = document.getElementById('notes-textarea');
    const notesBackBtn = document.getElementById('notes-back-btn');
    const notesDeleteBtn = document.getElementById('notes-delete-btn');

    const themeToggleBtn = document.getElementById('theme-toggle-btn');
    const themeIcon = document.getElementById('theme-icon');

    let notesData = JSON.parse(localStorage.getItem('notesData')) || [];
    let currentNoteId = null;

    // Função para alternar as cores dos cards no modo escuro
    function getCardColor(noteType, isDarkMode) {
        if (isDarkMode) {
            return noteType === 'task' ? '#002b4d' : '#4d3100';
        } else {
            return noteType === 'task' ? '#e6f7ff' : '#fff0e6';
        }
    }

    function showScreen(screenId) {
        document.querySelectorAll('.screen').forEach(screen => {
            screen.classList.remove('active');
        });
        document.getElementById(screenId).classList.add('active');

        if (screenId === 'home-screen') {
            addBtn.style.display = 'flex';
        } else {
            addBtn.style.display = 'none';
        }
    }

    function toggleTheme() {
        document.body.classList.toggle('dark-mode');
        const isDarkMode = document.body.classList.contains('dark-mode');
        localStorage.setItem('theme', isDarkMode ? 'dark' : 'light');
        updateThemeIcon(isDarkMode);
        renderCards(); // Atualiza os cards com as novas cores
    }

    function updateThemeIcon(isDarkMode) {
        if (isDarkMode) {
            themeIcon.innerHTML = `<path d="M12 2.25A9.75 9.75 0 1 0 21.75 12 9.75 9.75 0 0 0 12 2.25z"/>`;
        } else {
            themeIcon.innerHTML = `<path d="M12 2.25a9.75 9.75 0 1 0 0 19.5 9.75 9.75 0 0 0 0-19.5zM12 4a8 8 0 1 1 0 16 8 8 0 0 1 0-16zM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0z"/>`;
        }
    }

    function loadTheme() {
        const savedTheme = localStorage.getItem('theme');
        if (savedTheme === 'dark') {
            document.body.classList.add('dark-mode');
            updateThemeIcon(true);
        } else {
            updateThemeIcon(false);
        }
    }

    function renderCards() {
        cardsContainer.innerHTML = '';
        const isDarkMode = document.body.classList.contains('dark-mode');
        if (notesData.length === 0) {
            cardsContainer.innerHTML = '<p style="text-align: center; margin-top: 50px; color: var(--icon-color);">Você ainda não tem anotações.<br>Clique no "+" para criar a primeira!</p>';
        } else {
            notesData.forEach(note => {
                const card = document.createElement('div');
                card.className = 'card';
                card.style.backgroundColor = getCardColor(note.type, isDarkMode);
                card.innerHTML = `
                    <h3>${note.title}</h3>
                    <p>${note.preview}</p>
                `;
                card.addEventListener('click', () => {
                    editNote(note.id);
                });
                cardsContainer.appendChild(card);
            });
        }
    }

    function saveData() {
        localStorage.setItem('notesData', JSON.stringify(notesData));
        renderCards();
    }

    function updatePreview(note) {
        if (note.type === 'task') {
            const completedCount = note.content.filter(item => item.completed).length;
            const totalCount = note.content.length;
            note.preview = `${completedCount} de ${totalCount} tarefas concluídas.`;
        } else if (note.type === 'notes') {
            note.preview = note.content.substring(0, 50) + (note.content.length > 50 ? '...' : '');
        }
    }

    function renderTaskList(note) {
        taskListItems.innerHTML = '';
        note.content.forEach((item, index) => {
            const li = document.createElement('li');
            li.className = `task-item ${item.completed ? 'completed' : ''}`;
            li.innerHTML = `
                <input type="checkbox" data-index="${index}" ${item.completed ? 'checked' : ''}>
                <input type="text" class="task-item-text" value="${item.text}">
                <button class="delete-task-btn" data-index="${index}">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="16" height="16"><path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg>
                </button>
            `;
            taskListItems.appendChild(li);
        });
    }

    function editNote(id) {
        const note = notesData.find(n => n.id === id);
        if (!note) return;

        currentNoteId = id;

        if (note.type === 'task') {
            taskTitleInput.value = note.title;
            renderTaskList(note);
            showScreen('edit-task-screen');
        } else if (note.type === 'notes') {
            notesTitleInput.value = note.title;
            notesTextarea.value = note.content;
            showScreen('edit-notes-screen');
        }
    }

    // Listeners para a tela de edição de tarefas
    addTaskInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && addTaskInput.value.trim() !== '') {
            const note = notesData.find(n => n.id === currentNoteId);
            if (note) {
                note.content.push({ text: addTaskInput.value.trim(), completed: false });
                addTaskInput.value = '';
                updatePreview(note);
                saveData();
                renderTaskList(note);
            }
        }
    });

    taskListItems.addEventListener('change', (e) => {
        if (e.target.type === 'checkbox') {
            const index = e.target.dataset.index;
            const note = notesData.find(n => n.id === currentNoteId);
            if (note) {
                note.content[index].completed = e.target.checked;
                updatePreview(note);
                saveData();
                renderTaskList(note);
            }
        }
    });

    taskListItems.addEventListener('click', (e) => {
        if (e.target.closest('.delete-task-btn')) {
            const btn = e.target.closest('.delete-task-btn');
            const index = btn.dataset.index;
            const note = notesData.find(n => n.id === currentNoteId);
            if (note) {
                note.content.splice(index, 1);
                updatePreview(note);
                saveData();
                renderTaskList(note);
            }
        }
    });

    // Listeners para salvamento automático de títulos e conteúdos
    taskTitleInput.addEventListener('input', () => {
        const note = notesData.find(n => n.id === currentNoteId);
        if (note) {
            note.title = taskTitleInput.value;
            saveData();
        }
    });

    notesTitleInput.addEventListener('input', () => {
        const note = notesData.find(n => n.id === currentNoteId);
        if (note) {
            note.title = notesTitleInput.value;
            saveData();
        }
    });

    notesTextarea.addEventListener('input', () => {
        const note = notesData.find(n => n.id === currentNoteId);
        if (note) {
            note.content = notesTextarea.value;
            updatePreview(note);
            saveData();
        }
    });

    // Listeners para deletar listas/anotações inteiras
    taskDeleteBtn.addEventListener('click', () => {
        if (confirm('Tem certeza que deseja apagar esta lista?')) {
            notesData = notesData.filter(n => n.id !== currentNoteId);
            saveData();
            showScreen('home-screen');
            currentNoteId = null;
        }
    });

    notesDeleteBtn.addEventListener('click', () => {
        if (confirm('Tem certeza que deseja apagar esta anotação?')) {
            notesData = notesData.filter(n => n.id !== currentNoteId);
            saveData();
            showScreen('home-screen');
            currentNoteId = null;
        }
    });

    // Ações de clique
    addBtn.addEventListener('click', () => {
        selectTypeScreen.classList.add('active');
    });

    selectTypeScreen.addEventListener('click', (e) => {
        if (e.target.id === 'select-type-screen') {
            selectTypeScreen.classList.remove('active');
        }
    });

    taskListOption.addEventListener('click', () => {
        const newNote = {
            id: Date.now(),
            type: 'task',
            title: 'Nova Lista de Tarefas',
            content: [],
            color: '#e6f7ff',
            preview: 'Nenhum item adicionado.'
        };
        notesData.push(newNote);
        saveData();
        selectTypeScreen.classList.remove('active');
        editNote(newNote.id);
    });

    notesListOption.addEventListener('click', () => {
        const newNote = {
            id: Date.now(),
            type: 'notes',
            title: 'Novo Bloco de Notas',
            content: '',
            color: '#fff0e6',
            preview: 'Anotação vazia.'
        };
        notesData.push(newNote);
        saveData();
        selectTypeScreen.classList.remove('active');
        editNote(newNote.id);
    });

    taskBackBtn.addEventListener('click', () => {
        showScreen('home-screen');
        currentNoteId = null;
    });

    notesBackBtn.addEventListener('click', () => {
        showScreen('home-screen');
        currentNoteId = null;
    });

    themeToggleBtn.addEventListener('click', toggleTheme);

    // Inicializa a aplicação
    loadTheme();
    renderCards();
});