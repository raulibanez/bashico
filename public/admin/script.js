let questionsData = {};

// Cargar preguntas al iniciar
document.addEventListener('DOMContentLoaded', () => {
  loadQuestions();
});

function loadQuestions() {
  setTimeout(() => {
    fetch("https://bashico.glitch.me/api/preguntas")
    .then(response => response.json())
    .then(data => {
      questionsData = data.preguntas;
      renderQuestionsList();
    })
    .catch(error => {
      console.error("Error al cargar las preguntas:", error);
      alert("Error al cargar las preguntas. Verifica la consola para más detalles.");
    });
  }, 250)
}

function renderQuestionsList() {
  const questionsList = document.getElementById('questions-list');
  questionsList.innerHTML = '';

  if (Object.keys(questionsData).length === 0) {
    questionsList.innerHTML = '<p>No hay preguntas aún.</p>';
    return;
  }

  Object.entries(questionsData).forEach(([id, question]) => {
    const questionElement = document.createElement('div');
    questionElement.className = 'question-item';
    questionElement.innerHTML = `
      <div class="question-header">
        <span class="question-id">#${id}</span>
        <span class="question-difficulty ${question.dificultad}">${question.dificultad}</span>
        <span class="question-category">${question.categoria}</span>
      </div>
      <div class="question-text">${question.texto}</div>
      <div class="question-actions">
        <button class="edit-btn" onclick="editQuestion('${id}')">EDITAR</button>
        <button class="delete-btn" onclick="deleteQuestion('${id}')">ELIMINAR</button>
      </div>
    `;
    questionsList.appendChild(questionElement);
  });
}

function addNewQuestion() {
  const questionData = {
    texto: document.getElementById('questionText').value,
    respuestas: document.getElementById('questionAnswers').value.split(',').map(r => r.trim()),
    dificultad: document.getElementById('questionDifficulty').value,
    categoria: document.getElementById('questionCategory').value,
    comandos: document.getElementById('questionCommands').value.split(',').map(c => c.trim()),
    explicacion: document.getElementById('questionExplanation').value,
    terminal: {
      prompt: document.getElementById('terminalPrompt').value,
      inicial: document.getElementById('terminalInitial').value
    }
  };

  fetch("https://bashico.glitch.me/api/createPregunta", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(questionData)
  })
    .then(response => response.json())
    .then(data => {
      console.log("Pregunta agregada:", data);
      loadQuestions();  // Cargar nuevamente las preguntas
      closeEditModal();
    })
    .catch(error => console.error("Error al agregar la pregunta:", error));
}

function editQuestion(id) {
  const question = questionsData[id];
  if (!question) return;

  document.getElementById('questionId').value = id;
  document.getElementById('questionText').value = question.texto;
  document.getElementById('questionAnswers').value = question.respuestas.join(', ');
  document.getElementById('questionDifficulty').value = question.dificultad;
  document.getElementById('questionCategory').value = question.categoria;
  document.getElementById('terminalPrompt').value = question.terminal.prompt;
  document.getElementById('terminalInitial').value = question.terminal.inicial;
  document.getElementById('questionCommands').value = question.comandos.join(', ');
  document.getElementById('questionExplanation').value = question.explicacion || '';
  document.getElementById('editModalContainer').style.display = 'flex';
}

function saveQuestion() {
  const id = document.getElementById('questionId').value;
  const questionData = {
    texto: document.getElementById('questionText').value,
    respuestas: document.getElementById('questionAnswers').value.split(',').map(r => r.trim()),
    dificultad: document.getElementById('questionDifficulty').value,
    categoria: document.getElementById('questionCategory').value,
    comandos: document.getElementById('questionCommands').value.split(',').map(c => c.trim()),
    explicacion: document.getElementById('questionExplanation').value,
    terminal: {
      prompt: document.getElementById('terminalPrompt').value,
      inicial: document.getElementById('terminalInitial').value
    }
  };

  fetch(`https://bashico.glitch.me/api/editPregunta/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(questionData)
  })
    .then(response => response.json())
    .then(data => {
      console.log("Pregunta editada:", data);
      loadQuestions();  // Cargar nuevamente las preguntas
      closeEditModal();
    })
    .catch(error => console.error("Error al editar la pregunta:", error));
}

function deleteQuestion(id) {
  if (!confirm(`¿Eliminar la pregunta #${id}?`)) return;

  fetch("/api/deletePregunta", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id }) 
  })
    .then(response => {
      if (!response.ok) {
        throw new Error(`Error del servidor: ${response.status}`);
      }
      return response.json();
    })
    .then(data => {
      if (data.error) {
        throw new Error(data.error);
      }
      console.log(data.message);
      loadQuestions();
    })
    .catch(error => console.error("Error al eliminar la pregunta:", error.message));
}


function closeEditModal() {
  document.getElementById('editModalContainer').style.display = 'none';
}
