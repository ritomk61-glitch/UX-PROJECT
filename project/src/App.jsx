import { useState } from "react";

function App() {
  const questionBank = {
    react: [
      { q: "What is React?", keywords: ["javascript", "library", "ui"] },
      { q: "What is useState?", keywords: ["state", "hook"] },
      { q: "What is useEffect?", keywords: ["effect"] },
      { q: "What is JSX?", keywords: ["javascript", "html"] },
      { q: "What is Virtual DOM?", keywords: ["virtual", "dom"] }
    ],
    python: [
      { q: "What is Python?", keywords: ["language"] },
      { q: "What is list?", keywords: ["collection"] },
      { q: "What is tuple?", keywords: ["immutable"] },
      { q: "What is dictionary?", keywords: ["key", "value"] },
      { q: "What is lambda function?", keywords: ["anonymous"] }
    ],
    javascript: [
      { q: "What is closure?", keywords: ["function", "scope"] },
      { q: "What is hoisting?", keywords: ["top"] },
      { q: "What is event loop?", keywords: ["async"] },
      { q: "Difference var let const?", keywords: ["scope"] },
      { q: "What is callback?", keywords: ["function"] }
    ],
    cpp: [
      { q: "What is C++?", keywords: ["language"] },
      { q: "What is pointer?", keywords: ["address"] },
      { q: "What is OOP?", keywords: ["object"] },
      { q: "What is inheritance?", keywords: ["parent"] },
      { q: "What is polymorphism?", keywords: ["many"] }
    ],
    java: [
      { q: "What is Java?", keywords: ["language"] },
      { q: "What is JVM?", keywords: ["virtual"] },
      { q: "What is inheritance?", keywords: ["parent"] },
      { q: "What is interface?", keywords: ["abstract"] },
      { q: "What is encapsulation?", keywords: ["data"] }
    ],
    css: [
  { q: "What is CSS?", keywords: ["style"] },
  { q: "What is a class selector?", keywords: ["dot"] },
  { q: "What is an id selector?", keywords: ["unique"] },
  { q: "What is flexbox?", keywords: ["layout"] },
  { q: "What is grid?", keywords: ["two-dimensional"] },
  { q: "What is margin?", keywords: ["space"] },
  { q: "What is padding?", keywords: ["inside"] },
  { q: "What is display property?", keywords: ["block"] },
  { q: "What is position property?", keywords: ["relative"] },
  { q: "What is z-index?", keywords: ["layer"] }
]
  };

  const [language, setLanguage] = useState("react");
  const [question, setQuestion] = useState("");
  const [keywords, setKeywords] = useState([]);
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState("");
  const [score, setScore] = useState(0);
  const [count, setCount] = useState(0);

  const startInterview = () => {
    setScore(0);
    setCount(0);
    loadQuestion();
  };

  const loadQuestion = () => {
    const questions = questionBank[language];
    const random = questions[Math.floor(Math.random() * questions.length)];

    setQuestion(random.q);
    setKeywords(random.keywords);
    setAnswer("");
    setFeedback("");
  };

  const checkAnswer = () => {
    let match = 0;

    keywords.forEach((word) => {
      if (answer.toLowerCase().includes(word)) {
        match++;
      }
    });

    if (match === keywords.length) {
      setFeedback("✅ Perfect Answer!");
      setScore((prev) => prev + 2);
    }
   const userAnswer = answer.toLowerCase();

  if (userAnswer.includes("not")) {
    setFeedback("❌ Wrong Answer");
    setCount((prev) => prev + 1);
    return;
  }  
    else if (match > 0) {
      setFeedback("👍 Partially Correct");
      setScore((prev) => prev + 1);
    } else {
      setFeedback("❌ Incorrect Answer");
    }

    setCount((prev) => prev + 1);
  };

  const nextQuestion = () => {
    if (count >= 4) {
      setQuestion("🎉 Interview Completed!");
      setFeedback(`Final Score: ${score}/10`);
      return;
    }

    loadQuestion();
  };

  return (
    <div style={{ textAlign: "center", marginTop: "50px" }}>
      <h1>AI Mock Interview Simulator</h1>

      <div style={{ display: "flex", gap: "10px", justifyContent:"center"}}>
  <button onClick={() => setLanguage("react")}>React</button>
  <button onClick={() => setLanguage("python")}>Python</button>
  <button onClick={() => setLanguage("javascript")}>JavaScript</button>
  <button onClick={() => setLanguage("cpp")}>C++</button>
  <button onClick={() => setLanguage("java")}>Java</button>
  <button onClick={() => setLanguage("css")}>CSS</button>
</div>
      <br /><br />

      <button onClick={startInterview}>Start Interview</button>

      <h2>{question}</h2>

      {question && question !== "🎉 Interview Completed!" && (
        <>
          <p>Question No: {count + 1} / 5</p>

          <input
            type="text"
            placeholder="Type your answer"
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            style={{ padding: "10px", width: "300px" }}
          />

          <br /><br />

          <button onClick={checkAnswer}>Submit</button>
          <button onClick={nextQuestion} style={{ marginLeft: "10px" }}>
            Next
          </button>

          <h3>{feedback}</h3>
          <p>Score: {score}</p>
        </>
      )}
    </div>
  );
}

export default App;