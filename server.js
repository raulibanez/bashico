// init project
const express = require("express");
const fs = require("fs");
const app = express();
const cors = require("cors");
const path = require("path");

const PORT = process.env.PORT || 3000;
const FILE_PATH = "preguntas.json";

app.use(express.json());
app.use(cors());
app.use(express.static(path.join(__dirname, "public")));

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.get("/api/preguntas", (req, res) => {
  fs.readFile(FILE_PATH, "utf8", (err, data) => {
    if (err) {
      return res.status(500).json({ error: "Error al leer el archivo" });
    }
    res.json(JSON.parse(data));
  });
});

app.post("/api/createPregunta", (req, res) => {
  console.log("Datos recibidos para agregar pregunta:", req.body);

  const {
    texto,
    respuestas,
    dificultad,
    categoria,
    comandos,
    explicacion,
    terminal,
  } = req.body;

  // Verificar que los datos esenciales estén presentes
  if (!texto || !respuestas || !dificultad || !categoria || !comandos) {
    return res.status(400).json({ error: "Faltan datos necesarios" });
  }

  fs.readFile(FILE_PATH, "utf8", (err, data) => {
    if (err) {
      console.error("Error al leer el archivo:", err);
      return res.status(500).json({ error: "Error al leer el archivo" });
    }

    let preguntas;
    try {
      preguntas = JSON.parse(data);
      if (!preguntas.preguntas || typeof preguntas.preguntas !== "object") {
        throw new Error("El formato del archivo JSON no es válido");
      }
    } catch (error) {
      console.error("Error al parsear JSON:", error);
      return res
        .status(500)
        .json({ error: "Formato inválido en preguntas.json" });
    }

    // Generar un nuevo ID (basado en la clave más alta existente + 1)
    const newId = Object.keys(preguntas.preguntas).length + 1;
    preguntas.preguntas[newId] = {
      texto,
      respuestas,
      dificultad,
      categoria,
      comandos,
      explicacion,
      terminal,
    };

    // Guardar la nueva pregunta en el archivo
    fs.writeFile(FILE_PATH, JSON.stringify(preguntas, null, 2), (err) => {
      if (err) {
        console.error("Error al escribir el archivo:", err);
        return res.status(500).json({ error: "Error al guardar el archivo" });
      }

      console.log("Pregunta agregada correctamente");
      res.json({ message: "Pregunta agregada correctamente", id: newId });
    });
  });
});

app.put("/api/editPregunta/:id", (req, res) => {
  const id = req.params.id;
  console.log("Datos recibidos para editar la pregunta:", req.body);

  const {
    texto,
    respuestas,
    dificultad,
    categoria,
    comandos,
    explicacion,
    terminal,
  } = req.body;

  // Verificar que los datos esenciales estén presentes
  if (!texto || !respuestas || !dificultad || !categoria || !comandos) {
    return res.status(400).json({ error: "Faltan datos necesarios" });
  }

  fs.readFile(FILE_PATH, "utf8", (err, data) => {
    if (err) {
      console.error("Error al leer el archivo:", err);
      return res.status(500).json({ error: "Error al leer el archivo" });
    }

    let preguntas;
    try {
      preguntas = JSON.parse(data);
      if (!preguntas.preguntas || typeof preguntas.preguntas !== "object") {
        throw new Error("El formato del archivo JSON no es válido");
      }
    } catch (error) {
      console.error("Error al parsear JSON:", error);
      return res
        .status(500)
        .json({ error: "Formato inválido en preguntas.json" });
    }

    // Verificar si la pregunta con el ID existe
    if (!preguntas.preguntas[id]) {
      return res.status(404).json({ error: "Pregunta no encontrada" });
    }

    // Actualizar los datos de la pregunta
    preguntas.preguntas[id] = {
      texto,
      respuestas,
      dificultad,
      categoria,
      comandos,
      explicacion,
      terminal,
    };

    // Guardar los cambios en el archivo
    fs.writeFile(FILE_PATH, JSON.stringify(preguntas, null, 2), (err) => {
      if (err) {
        console.error("Error al escribir el archivo:", err);
        return res.status(500).json({ error: "Error al guardar el archivo" });
      }

      console.log("Pregunta editada correctamente");
      res.json({ message: "Pregunta editada correctamente" });
    });
  });
});

app.post("/api/deletePregunta", (req, res) => {
  console.log("Cuerpo recibido en req.body:", req.body); // Debugging

  const { id } = req.body; // Obtenemos el ID de la pregunta
  if (!id) {
    return res.status(400).json({ error: "ID no proporcionado" });
  }

  fs.readFile(FILE_PATH, "utf8", (err, data) => {
    if (err) {
      console.error("Error al leer el archivo:", err);
      return res.status(500).json({ error: "Error al leer el archivo" });
    }

    let preguntas;
    try {
      preguntas = JSON.parse(data);
      if (!preguntas.preguntas || typeof preguntas.preguntas !== "object") {
        throw new Error("El formato del archivo JSON no es válido");
      }
    } catch (error) {
      console.error("Error al parsear JSON:", error);
      return res
        .status(500)
        .json({ error: "Formato inválido en preguntas.json" });
    }

    // Verificar si la pregunta existe en el objeto de preguntas
    if (!preguntas.preguntas[id]) {
      return res.status(404).json({ error: "Pregunta no encontrada" });
    }

    // Eliminar la pregunta usando el ID
    delete preguntas.preguntas[id];

    // Guardar los cambios en el archivo
    fs.writeFile(FILE_PATH, JSON.stringify(preguntas, null, 2), (err) => {
      if (err) {
        console.error("Error al escribir el archivo:", err);
        return res.status(500).json({ error: "Error al guardar el archivo" });
      }

      console.log("Pregunta eliminada correctamente");
      res.json({ message: "Pregunta eliminada correctamente" });
    });
  });
});

app.listen(PORT, () => {
  console.log(`Servidor escuchando en http://localhost:${PORT}`);
});
