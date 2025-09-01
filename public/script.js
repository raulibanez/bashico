fetch("https://bashico.glitch.me/api/preguntas")
  .then((response) => response.json())
  .then((data) => Object.values(data.preguntas))
  .then((questions) => {
    let currentQuestionIndex = 0;
    const userAnswers = [];
    const shuffledQuestions = questions.sort(() => Math.random() - 0.5);

    const terminal = document.getElementById("termynal");
    const questionContainer = document.getElementById("question-container");

    function displayQuestion() {
      terminal.innerHTML = ""; // Limpiar el contenido del terminal
      questionContainer.innerHTML = ""; // Limpiar el contenido del contenedor de preguntas
      if (currentQuestionIndex < shuffledQuestions.length) {
        const question = shuffledQuestions[currentQuestionIndex];

        const questionElement = document.createElement("div");
        questionElement.classList.add("qTelement");
        questionElement.classList.add("fade-in");
        const Qquestion = document.createElement("h3");
        Qquestion.innerHTML = `<b style="font-size:8px; margin-bottom:3px; margin-right:2px; display: inline-block; vertical-align: middle;">⚪</b> Pregunta #${
          currentQuestionIndex + 1
        }`;
        questionElement.appendChild(Qquestion);
        const qText = document.createElement("h4");
        qText.classList.add("fade-in");
        qText.textContent = question.texto;
        questionElement.appendChild(qText);
        questionContainer.appendChild(questionElement);

        // Eliminar clases anteriores de dificultad
        questionElement.classList.remove("facil", "media", "dificil");

        // Asignar la nueva clase según la dificultad de la pregunta
        if (question.dificultad === "baja") {
          questionElement.classList.add("facil");
        } else if (question.dificultad === "media") {
          questionElement.classList.add("media");
        } else if (question.dificultad === "alta") {
          questionElement.classList.add("dificil");
        }

        if (question.terminal.inicial) {
          const guideElement = document.createElement("span");
          guideElement.setAttribute("data-ty", "span");
          guideElement.style.whiteSpace = 'pre';
          if (question.terminal.inicial.includes('<cmdbash>')) {
            guideElement.style.lineHeight = "1.2";
          } else {
            guideElement.style.lineHeight = "2";
          }
          guideElement.classList.add("fade-in");
          guideElement.innerHTML = question.terminal.inicial
            .replace(/\n/g, "<br>")
            .replace(
              "<prompt>",
              "<span style='color: var(--color-text-subtle)'>"
            )
            .replace("</prompt>", "</span>")
            .replace(
              "<cmdbash>",
              "<span style='white-space: pre; font-size: 16px;'>"
            )
            .replace("</cmdbash>", "</span>");
          terminal.appendChild(guideElement);
        }

        createInputLine();
      } else {
        const endMessage = document.createElement("span");
        endMessage.setAttribute("data-ty", "input");
        endMessage.classList.add("fade-in");
        endMessage.textContent = "📋 Cuestionario completado.";
        const answersGood = document.createElement("span");
        answersGood.setAttribute("data-ty", "input");
        answersGood.classList.add("fade-in");
        answersGood.textContent =
          "Has contestado bien " +
          userAnswers.filter((answer) => answer.correcta).length +
          " de " +
          userAnswers.length +
          " preguntas.";
        const intss = parseInt(localStorage.getItem('intentos'))
        const newints = intss+1
        localStorage.setItem('intentos', newints);
        let intRsps = JSON.parse(localStorage.getItem('rspss')) || [];
        intRsps.push({
          intento: newints,
          fecha: new Date().toISOString(),
          respuestas: userAnswers
        });
        localStorage.setItem('rspss', JSON.stringify(intRsps));
        terminal.appendChild(endMessage);
        terminal.appendChild(answersGood);
        const repeatButton = document.createElement("button");
        repeatButton.textContent = "Repetir";
        repeatButton.classList.add("nextBTN");
        repeatButton.classList.add("fade-in");
        repeatButton.addEventListener("click", function() {
          location.reload();
        })
        terminal.appendChild(repeatButton);
      }
    }

    function createInputLine() {
      const question = shuffledQuestions[currentQuestionIndex];
      const inputLine = document.createElement("div");
      inputLine.classList.add("input-line", "fade-in");
      inputLine.innerHTML = `<span style="color: var(--color-text-subtle)">${question.terminal.prompt}</span><input id="inputTerminal" type="text" autocorrect="off" autocomplete="off" autofocus/>`;
      terminal.appendChild(inputLine);
      const input = inputLine.querySelector("input");
      input.focus();
      input.addEventListener("keydown", function (event) {
        if (event.key === "Enter") {
          input.disabled = true; // Disable the input field
          checkAnswer(input.value, inputLine);
        }
      });
    }

    function checkAnswer(userAnswer, inputLine) {
      const correctAnswers = shuffledQuestions[currentQuestionIndex].respuestas;
      const explicacionCMD = shuffledQuestions[currentQuestionIndex].explicacion;
      const hrElementdos = document.createElement("hr");
      const result = document.createElement("span");
      result.setAttribute("data-ty", "div");
      result.classList.add("fade-in");

      // Verificar si la respuesta es correcta (comparación directa)
      const isExactMatch = correctAnswers.includes(userAnswer.trim());

      // Verificar si hay alguna respuesta que sea una expresión regular válida
      const regexMatches = correctAnswers.some((answer) => {
        if (answer.startsWith("/") && answer.endsWith("/")) {
          try {
            const regex = new RegExp(answer.slice(1, -1)); // Convertir en regex sin las barras `/`
            return regex.test(userAnswer.trim());
          } catch (e) {
            console.error(`Expresión regular inválida: ${answer}`, e);
            return false;
          }
        }
        return false;
      });

      if (isExactMatch || regexMatches) {
        result.textContent = "✅ Correcto";
      } else {
        hrElementdos.classList.add("fade-in");
        if (!explicacionCMD) {
                  // Filtrar respuestas para mostrar solo las que NO son expresiones regulares
          const formattedAnswers = correctAnswers
            .filter((answer) => !(answer.startsWith("/") && answer.endsWith("/"))) // Excluir regex
            .join("<br>&nbsp;&nbsp;- ");

          result.innerHTML = `<span class="resultado" style='color:red;'>❌ ERROR:</span> Las respuestas correctas son: <br>&nbsp; -  ${
            formattedAnswers || "Respuesta válida según el patrón esperado"
          }`;

          result.classList.add("resultado-incorrecto");
        } else {
          result.innerHTML = `<span class="resultado" style='color:red;'>❌ ERROR:</span> ${explicacionCMD}`
          result.classList.add("resultado-incorrecto");
        }
      }

      terminal.appendChild(hrElementdos);
      terminal.appendChild(result);
      userAnswers.push({
        pregunta: shuffledQuestions[currentQuestionIndex].texto,
        respuesta: userAnswer,
        dificultad: shuffledQuestions[currentQuestionIndex].dificultad,
        categoria: shuffledQuestions[currentQuestionIndex].categoria,
        cmds: shuffledQuestions[currentQuestionIndex].comandos,
        correcta: isExactMatch || regexMatches,
      });
      currentQuestionIndex++;

      const nextButton = document.createElement("button");
      nextButton.id = "botonSiguiente";
      nextButton.textContent = "Siguiente";
      nextButton.classList.add("nextBTN");
      nextButton.classList.add("fade-in");
      nextButton.addEventListener("click", () => {
        document.removeEventListener("keydown", handleEnter);
        displayQuestion();
      });
      terminal.appendChild(nextButton);

      const handleEnter = function (event) {
        if (event.key === "Enter" && terminal.querySelector(".nextBTN")) {
          document.removeEventListener("keydown", handleEnter);
          displayQuestion();
        }
      };

      setTimeout(() => {
        document.addEventListener("keydown", handleEnter);
      }, 100);
    }

    displayQuestion();
  })
  .catch((error) => console.error("Error al cargar las preguntas:", error));

document.addEventListener("click", () => {
  const input = document.querySelector("input");
  if (input) {
    input.focus();
  }
});

document.addEventListener("focusout", (event) => {
  setTimeout(() => {
    const input = document.querySelector("input");
    if (input && document.activeElement !== input) {
      input.focus();
    }
  }, 10);
});

function openHelpModal() {
    const modalContainer = document.getElementById('modalContainer');
    modalContainer.style.display = 'flex';
}

function closeHelpModal() {
    const modal = document.getElementById('modal');
    const modalContainer = document.getElementById('modalContainer');

    modal.classList.add('closing');
    setTimeout(() => {
        modalContainer.style.display = 'none';
        modal.classList.remove('closing');
    }, 300);
}