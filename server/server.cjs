
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const dotenv = require("dotenv");

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connected successfully");
  })
  .catch((error) => {
    console.error("MongoDB connection error:", error.message);
  });

const quizAnswerSchema = new mongoose.Schema(
  {
    question: { type: String, required: true },
    selectedAnswer: { type: String, required: true },
    correctAnswer: { type: String, required: true },
    isCorrect: { type: Boolean, required: true },
  },
  { _id: false }
);

const feedbackSchema = new mongoose.Schema(
  {
    feeling: { type: String, required: true },
    favourite: { type: String, required: true },
    rating: { type: String, required: true },
    message: { type: String, required: true },
    quizAnswers: {
      type: [quizAnswerSchema],
      required: true,
      validate: (value) => value.length === 8,
    },
    quizScore: { type: Number, required: true, min: 0, max: 8 },
    totalQuestions: { type: Number, required: true, default: 8 },
  },
  { timestamps: true }
);

const Feedback = mongoose.model("Feedback", feedbackSchema);

app.get("/", (req, res) => {
  res.send("Our Little Universe API is running!");
});

app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    message: "Backend is running",
    database: mongoose.connection.readyState === 1
      ? "connected"
      : "disconnected",
  });
});

app.post("/api/feedback", async (req, res) => {
  try {
    const {
      feeling,
      favourite,
      rating,
      message,
      quizAnswers,
      quizScore,
      totalQuestions,
    } = req.body;

    if (
      !feeling ||
      !favourite ||
      !rating ||
      !message?.trim() ||
      !Array.isArray(quizAnswers) ||
      quizAnswers.length !== 8 ||
      !Number.isInteger(quizScore) ||
      quizScore < 0 ||
      quizScore > 8 ||
      totalQuestions !== 8
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all feedback and quiz details.",
      });
    }

    const calculatedScore = quizAnswers.filter(
      (answer) =>
        answer.selectedAnswer === answer.correctAnswer
    ).length;

    if (
      calculatedScore !== quizScore ||
      quizAnswers.some(
        (answer) =>
          answer.isCorrect !==
          (answer.selectedAnswer === answer.correctAnswer)
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Quiz results are inconsistent.",
      });
    }

    const newFeedback = new Feedback({
      feeling,
      favourite,
      rating,
      message: message.trim(),
      quizAnswers,
      quizScore: calculatedScore,
      totalQuestions: 8,
    });

    await newFeedback.save();

    res.status(201).json({
      success: true,
      message: "Feedback and quiz results saved successfully!",
    });
  } catch (error) {
    console.error("Feedback saving error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to save feedback.",
    });
  }
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});



