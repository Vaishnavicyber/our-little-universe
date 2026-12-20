
import React, { useEffect, useState } from "react";

// FRIENDSHIP STORY
const story = [
  {
    title: "Our First Meeting",
    text: "We first met at school in 2023. We didn't talk, but somehow our eyes kept meeting. ❤️",
  },
  {
    title: "The Chocolate Day",
    text: "On our public exam result day, you came with your friend to give chocolates to the teachers. We saw each other, but still didn't speak.",
  },
  {
    title: "One More Eye Contact",
    text: "A week later, I saw you riding a scooty with your friend. Once again, just eye contact.",
  },
  {
    title: "The Bus Stop Memory",
    text: "One or two weeks later, we met at the bus stop. We froze and looked at each other without saying anything.",
  },
  {
    title: "27 October 2025",
    text: "You followed me on Instagram. I accepted your request and followed you back. A small notification became a special beginning.",
  },
  {
    title: "30 October 2025",
    text: "It was my birthday. You messaged me, 'Happy birthday Vaishu ma'. I was so surprised and happy!",
  },
  {
    title: "31 October 2025",
    text: "You shared your phone number and asked me to call you in the evening. I was nervous, but I called. That conversation made me really happy.",
  },
  {
    title: "2 July 2026",
    text: "Another date that has a special place in our friendship story. Some memories are special even when words cannot explain them.",
  },
];

// QUIZ QUESTIONS
const questions = [
  {
    question: "In which year did we first meet at school?",
    options: ["2022", "2023", "2024", "2025"],
    answer: "2023",
  },
  {
    question: "On which date did you follow me on Instagram?",
    options: [
      "27 October 2025",
      "30 October 2025",
      "31 October 2025",
      "2 July 2026",
    ],
    answer: "27 October 2025",
  },
  {
    question: "When is my birthday?",
    options: ["27 October", "30 October", "31 October", "5 January"],
    answer: "30 October",
  },
  {
    question: "What was your birthday message?",
    options: [
      "Happy birthday dear",
      "Happy birthday Vaishu ma",
      "Many more happy returns",
      "Have a great day",
    ],
    answer: "Happy birthday Vaishu ma",
  },
  {
    question: "On which date did you share your phone number?",
    options: [
      "27 October 2025",
      "30 October 2025",
      "31 October 2025",
      "2 July 2026",
    ],
    answer: "31 October 2025",
  },
  {
    question: "How did we communicate before becoming friends?",
    options: ["Phone calls", "Messages", "Eye contact", "Letters"],
    answer: "Eye contact",
  },
  {
    question: "Which quality of yours is my favourite?",
    options: ["Your voice", "Your smile", "Your hairstyle", "Your dressing"],
    answer: "Your smile",
  },
  {
    question: "What is your special nickname?",
    options: ["Buddy", "Pa", "Bro", "Friend"],
    answer: "Pa",
  },
];

function App() {
  // PAGE NAVIGATION
  const [page, setPage] = useState("login");

  // LOGIN
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");

  // STORY
  const [storyIndex, setStoryIndex] = useState(0);

  // QUIZ
  const [answers, setAnswers] = useState({});
  const [score, setScore] = useState(0);

  // COUNTDOWN
  const [countdown, setCountdown] = useState(5);

  // FEEDBACK
  const [feeling, setFeeling] = useState("");
  const [favourite, setFavourite] = useState("");
  const [rating, setRating] = useState("");
  const [message, setMessage] = useState("");
  const [feedbackError, setFeedbackError] = useState("");
  const [saving, setSaving] = useState(false);

  // LOGIN FUNCTION
  function handleLogin(event) {
    event.preventDefault();

    if (username.trim().toLowerCase() !== "nithesh") {
      setLoginError("Please enter the correct name ❤️");
      return;
    }

    if (password !== "i hate you") {
      setLoginError("Wrong password! Try again ❤️");
      return;
    }

    setLoginError("");
    setPage("story");
  }

  // NEXT STORY
  function nextStory() {
    if (storyIndex < story.length - 1) {
      setStoryIndex((previous) => previous + 1);
    } else {
      setPage("quiz");
    }
  }

  // SELECT QUIZ ANSWER
  function selectAnswer(questionIndex, selectedAnswer) {
    setAnswers((previous) => ({
      ...previous,
      [questionIndex]: selectedAnswer,
    }));
  }

  // SUBMIT QUIZ
  function submitQuiz(event) {
    event.preventDefault();

    if (Object.keys(answers).length !== questions.length) {
      alert("Please answer all 8 questions ❤️");
      return;
    }

    const correctAnswers = questions.filter(
      (question, index) => answers[index] === question.answer
    ).length;

    setScore(correctAnswers);
    setPage("result");
  }

  // COUNTDOWN TIMER
  useEffect(() => {
    if (page !== "countdown") {
      return undefined;
    }

    if (countdown === 0) {
      const timer = setTimeout(() => {
        setPage("birthday");
      }, 1000);

      return () => clearTimeout(timer);
    }

    const timer = setTimeout(() => {
      setCountdown((previous) => previous - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [page, countdown]);

  // START COUNTDOWN
  function startCountdown() {
    setCountdown(5);
    setPage("countdown");
  }

  // SUBMIT FEEDBACK AND QUIZ ANSWERS TO MONGODB
  async function submitFeedback(event) {
    event.preventDefault();
    setFeedbackError("");

    if (!feeling || !favourite || !rating || !message.trim()) {
      setFeedbackError("Please complete every feedback field ❤️");
      return;
    }

    if (Object.keys(answers).length !== questions.length) {
      setFeedbackError("Quiz answers are missing. Please complete the quiz again.");
      return;
    }

    // Prepare all 8 quiz answers
    const quizAnswers = questions.map((question, index) => ({
      question: question.question,
      selectedAnswer: answers[index],
      correctAnswer: question.answer,
      isCorrect: answers[index] === question.answer,
    }));

    const calculatedScore = quizAnswers.filter(
      (item) => item.isCorrect
    ).length;

    setSaving(true);

    try {
      const response = await fetch(
        "https://our-little-universe-e7u8.onrender.com/api/feedback",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            feeling,
            favourite,
            rating,
            message: message.trim(),
            quizAnswers,
            quizScore: calculatedScore,
            totalQuestions: questions.length,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to save feedback."
        );
      }

      setFeedbackError("");
      setPage("thankyou");
    } catch (error) {
      console.error("Feedback submission error:", error);

      setFeedbackError(
        "Failed to connect to the server. Check that your backend is running on port 5000 and try again."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="app">
      <div className="stars"></div>

      {/* LOGIN PAGE */}
      {page === "login" && (
        <section className="card login-card">
          <p className="eyebrow">
            A little surprise for someone special
          </p>

          <h1>Our Little Universe ✨</h1>

          <p className="subtitle">
            A tiny world filled with our memories.
          </p>

          <form onSubmit={handleLogin}>
            <label htmlFor="username">Your name</label>

            <input
              id="username"
              type="text"
              placeholder="Enter your name"
              value={username}
              onChange={(event) =>
                setUsername(event.target.value)
              }
              required
            />

            <label htmlFor="password">Password</label>

            <input
              id="password"
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(event) =>
                setPassword(event.target.value)
              }
              required
            />

            {loginError && (
              <p className="error">{loginError}</p>
            )}

            <button type="submit">
              Enter Our Universe ❤️
            </button>
          </form>
        </section>
      )}

      {/* STORY PAGE */}
      {page === "story" && (
        <section className="card">
          <p className="eyebrow">
            Our friendship journey
          </p>

          <p className="counter">
            Memory {storyIndex + 1} of {story.length}
          </p>

          <h1>{story[storyIndex].title}</h1>

          <p className="story-text">
            {story[storyIndex].text}
          </p>

          <div className="progress">
            <div
              className="progress-fill"
              style={{
                width: `${
                  ((storyIndex + 1) / story.length) * 100
                }%`,
              }}
            ></div>
          </div>

          <button type="button" onClick={nextStory}>
            {storyIndex === story.length - 1
              ? "Let's Take the Quiz ❤️"
              : "Next Memory →"}
          </button>
        </section>
      )}

      {/* QUIZ PAGE */}
      {page === "quiz" && (
        <section className="card quiz-card">
          <p className="eyebrow">
            Let's see how well you remember!
          </p>

          <h1>Our Friendship Quiz 💜</h1>

          <p className="subtitle">
            Answer all 8 questions.
          </p>

          <form onSubmit={submitQuiz}>
            {questions.map((item, index) => (
              <div className="question" key={index}>
                <h3>
                  {index + 1}. {item.question}
                </h3>

                <div className="options">
                  {item.options.map((option) => (
                    <label className="option" key={option}>
                      <input
                        type="radio"
                        name={`question-${index}`}
                        value={option}
                        checked={answers[index] === option}
                        onChange={() =>
                          selectAnswer(index, option)
                        }
                      />

                      <span>{option}</span>
                    </label>
                  ))}
                </div>
              </div>
            ))}

            <button type="submit">
              Submit My Answers ❤️
            </button>
          </form>
        </section>
      )}

      {/* RESULT PAGE */}
      {page === "result" && (
        <section className="card">
          <p className="eyebrow">
            Quiz completed!
          </p>

          <h1>Your Score 💜</h1>

          <div className="score">
            {score}/8
          </div>

          <p className="story-text">
            {score === 8
              ? "Wow! Perfect score! You remember our memories so well! ❤️"
              : score >= 5
              ? "Great job! You remember many of our special memories!"
              : "That's okay! We still have many memories to make together."}
          </p>

          <button
            type="button"
            onClick={startCountdown}
          >
            Continue to Your Surprise 🎁
          </button>
        </section>
      )}

      {/* COUNTDOWN PAGE */}
      {page === "countdown" && (
        <section className="card countdown-card">
          <p className="eyebrow">
            Something special is waiting...
          </p>

          <h1>Ready, Thangoo?</h1>

          <div className="countdown-number">
            {countdown}
          </div>

          <p className="subtitle">
            Your birthday surprise is coming!
          </p>
        </section>
      )}

      {/* BIRTHDAY PAGE */}
      {page === "birthday" && (
        <section className="card birthday-card">
          <p className="eyebrow">
            A special day for a special person
          </p>

          <h1>HAPPY BIRTHDAY</h1>

          <h2>THANGOO! 🎂</h2>

          <div className="big-heart">
            ❤️
          </div>

          <p className="story-text">
            Wishing you a day filled with happiness,
            laughter and beautiful memories. Keep smiling,
            Pa. Your smile makes everything brighter!
          </p>

          <p className="subtitle">
            With lots of friendship and memories 💜
          </p>

          <button
            type="button"
            onClick={() => setPage("feedback")}
          >
            One Last Thing... 💜
          </button>
        </section>
      )}

      {/* FEEDBACK PAGE */}
      {page === "feedback" && (
        <section className="card feedback-card">
          <p className="eyebrow">
            Before you leave...
          </p>

          <h1>Tell Me Your Experience 💜</h1>

          <p className="subtitle">
            Your honest feedback means a lot!
          </p>

          <form onSubmit={submitFeedback}>
            <label htmlFor="feeling">
              1. How do you feel after seeing this website?
            </label>

            <select
              id="feeling"
              value={feeling}
              onChange={(event) =>
                setFeeling(event.target.value)
              }
              required
            >
              <option value="">Select your feeling</option>
              <option value="Happy">Happy 😊</option>
              <option value="Surprised">Surprised 😲</option>
              <option value="Emotional">Emotional 🥹</option>
              <option value="Loved">Loved ❤️</option>
            </select>

            <label htmlFor="favourite">
              2. Which part did you like the most?
            </label>

            <select
              id="favourite"
              value={favourite}
              onChange={(event) =>
                setFavourite(event.target.value)
              }
              required
            >
              <option value="">Select your favourite</option>
              <option value="Friendship Story">
                Friendship Story
              </option>
              <option value="Friendship Quiz">
                Friendship Quiz
              </option>
              <option value="Countdown">
                Countdown
              </option>
              <option value="Birthday Card">
                Birthday Card
              </option>
            </select>

            <label htmlFor="rating">
              3. Rate this surprise
            </label>

            <select
              id="rating"
              value={rating}
              onChange={(event) =>
                setRating(event.target.value)
              }
              required
            >
              <option value="">Select your rating</option>
              <option value="1">1 - Not good</option>
              <option value="2">2 - Okay</option>
              <option value="3">3 - Good</option>
              <option value="4">4 - Very good</option>
              <option value="5">5 - Amazing!</option>
            </select>

            <label htmlFor="message">
              4. Write something about your experience
            </label>

            <textarea
              id="message"
              placeholder="Tell me what you think..."
              value={message}
              onChange={(event) =>
                setMessage(event.target.value)
              }
              rows={5}
              required
            />

            {feedbackError && (
              <p className="error">
                {feedbackError}
              </p>
            )}

            <button
              type="submit"
              disabled={saving}
            >
              {saving
                ? "Saving your feedback..."
                : "Submit Feedback ❤️"}
            </button>
          </form>
        </section>
      )}

      {/* THANK YOU PAGE */}
      {page === "thankyou" && (
        <section className="card">
          <p className="eyebrow">
            Our Little Universe
          </p>

          <h1>Thank You, Pa! ❤️</h1>

          <div className="big-heart">
            💜
          </div>

          <p className="story-text">
            Your feedback and quiz results have been
            saved successfully. Thank you for being
            part of this little universe!
          </p>

          <p className="subtitle">
            Keep smiling, Thangoo! ✨
          </p>
        </section>
      )}
    </main>
  );
}

export default App;





