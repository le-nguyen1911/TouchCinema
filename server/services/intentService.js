import OpenAI from "openai";

let openAIClient = null;

export const getOpenAIClient = () => {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey || !apiKey.trim()) {
    return null;
  }
  if (!openAIClient) {
    openAIClient = new OpenAI({ apiKey: apiKey.trim() });
  }
  return openAIClient;
};

export async function detectIntent(question) {
  const client = getOpenAIClient();
  if (!client) {
    return { intent: "AI_DISABLED" };
  }

  const prompt = `
    Bạn là hệ thống phân tích ý định cho chatbot TouchCinema.

    Các intent hợp lệ:
      - SHOWTIME
      - SHOW_TODAY
      - SEATS
      - PAYMENT_PAID
      - PAYMENT_UNPAID
      - MOVIE_RATING
      - MOVIE_SUMMARY
      - MOVIE_RECOMMEND
      - POPULAR_MOVIE
      - BY_GENRE
      - PAYMENT_GUIDE
      - NAVIGATE
      - SMALLTALK
      - OTHER

    Trả về JSON STRICT:
    {
      "intent": "...",
      "movieName": "...",
      "showTime": "...",
      "genre": "...",
      "navTarget": "..."
    }

    Câu hỏi: "${question}"
  `;

  const completion = await client.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [{ role: "user", content: prompt }],
  });

  const raw = completion.choices[0]?.message?.content?.trim() || "";
  const json = raw.match(/\{[\s\S]*\}/);

  if (!json) return { intent: "OTHER" };

  try {
    return JSON.parse(json[0]);
  } catch (e) {
    console.log("JSON ERROR FROM GPT:", e.message);
    return { intent: "OTHER" };
  }
}
