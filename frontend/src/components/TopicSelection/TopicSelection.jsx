import { useNavigate } from "react-router-dom";
import "./TopicSelection.css";

const TOPICS = [
  { t: "Tell me about yourself", img: "/topic/student.jpg", icon: "👤" },
  { t: "Tell the story of this image.", img: "/topic/rabbit.jpg", icon: "🖼️" },
  { t: "What are your greatest strengths?", img: "/topic/strengths.jpg", icon: "💪" },
  { t: "Describe a challenge you overcame.", img: "/topic/challenge.jpg", icon: "🏆" },
];

function TopicSelection() {
  const nav = useNavigate();

  const select = (t) => {
    localStorage.setItem("topic", t);
    nav("/interview");
  };

  return (
    <div className="topic-container">
      <div className="topic-hero">
        <h1>Choose Your Topic</h1>
        <p>Select a topic to begin your AI-powered mock interview session</p>
      </div>
      <div className="row">
        {TOPICS.map((x, i) => (
          <div key={i} className="cardx" onClick={() => select(x.t)}>
            <img
              src={x.img}
              alt={x.t}
              onError={(e) => {
                e.target.style.display = "none";
                e.target.parentElement.style.background =
                  "linear-gradient(135deg, #1e3a5f, #312e81)";
              }}
            />
            <div className="overlay">
              <span>{x.icon} </span>
              {x.t}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default TopicSelection;