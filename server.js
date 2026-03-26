const express = require("express");
const axios = require("axios");

const app = express();
app.use(express.json());

// 🔑 PUNE CHEIA TA AICI
const OPENAI_API_KEY = process.env.OPENAI_API_KEY;

// PAGINA TOOL
app.get("/", (req, res) => {
  res.send(`
    <html>
    <body>
      <h1>AI Text Tool</h1>

      <textarea id="input" rows="10" style="width:100%;" placeholder="Paste your text..."></textarea>
      <br><br>

      <button onclick="generate()">Generate</button>

      <br><br>

      <textarea id="output" rows="10" style="width:100%;" placeholder="Result..."></textarea>

      <script>
        async function generate() {
          const text = document.getElementById("input").value;

          if (!text) {
            alert("Enter text first");
            return;
          }

          const res = await fetch("/generate", {
            method: "POST",
            headers: {
              "Content-Type": "application/json"
            },
            body: JSON.stringify({ prompt: text })
          });

          const data = await res.json();
          document.getElementById("output").value = data.result;
        }
      </script>
    </body>
    </html>
  `);
});

// GENERARE CU OPENAI
app.post("/generate", async (req, res) => {
  try {
    const response = await axios.post(
      "https://api.openai.com/v1/chat/completions",
      {
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content: "Rewrite and improve the user's text to sound natural and human."
          },
          {
            role: "user",
            content: req.body.prompt
          }
        ],
        max_tokens: 300
      },
      {
        headers: {
          Authorization: `Bearer ${OPENAI_API_KEY}`,
          "Content-Type": "application/json"
        }
      }
    );

    const result = response.data.choices[0].message.content;
    res.json({ result });

  } catch (error) {
    console.error(error.response?.data || error.message);
    res.status(500).json({ error: "AI error" });
  }
});

app.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});