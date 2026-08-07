let OpenAI = require("openai");
require("dotenv").config();
let fs = require("fs").promises;
let path = require('path');

let prompt = `The current date is ${new Date().toDateString()}. Summarize the major news from the last 48 hours, focusing on politics, the economy, and other significant national or global events. The response must begin with “# Daily News - [Current Date in full format, e.g., November 5th, 2025]”. After that, include a few concise paragraphs summarizing the main developments, followed by a bullet list of positive events and a bullet list of negative events. Format the entire response in Markdown with clear section headings, maintained at ~3900 characters or less. Do not include any commentary, follow-up questions, or additional text beyond the news summary itself, as the output will be automatically posted to a Discord server.`;

const client = new OpenAI();

(async () => {
  try {
    const response = await client.responses.create({
      model: "gpt-5-mini",
      tools: [{ type: "web_search" }],
      input: prompt,
    });
    let news = response.output_text ?? JSON.stringify(response, null, 2);
    const dir = path.join(__dirname, "newsMd");
    await fs.mkdir(dir, { recursive: true });
    const safeFilename = new Date().toDateString().replace(/[:.]/g, "-") + ".md";
    const filePath = path.join(dir, safeFilename);
    await fs.writeFile(filePath, news, "utf8");

    console.log(news);

  } catch (err) {
    console.error(err);
    process.exit(1);
  }

})();
