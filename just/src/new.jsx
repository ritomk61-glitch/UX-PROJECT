import { useState } from "react";

function HoverText() {
  const [color, setColor] = useState("black");

  return (
    <h1
      style={{ color: color }}
      onMouseEnter={() => setColor("red")}
      onMouseLeave={() => setColor("blue")}
    >
      Hover Over Me
    </h1>
  );
}

export default HoverText;