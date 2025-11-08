let { Client, GatewayIntentBits } = require("discord.js");
require("dotenv").config();
let fs = require("fs").promises;
let OpenAI = require("openai");
const aiAPI = new OpenAI();
let path = require("path");
let token = process.env.DISCORD_BOT_TOKEN;
let channelID = process.env.CHANNEL_ID;
const client = new Client({
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages],
});
let prompt = `The current date is ${new Date().toDateString()}. Summarize the major news from the last 48 hours, focusing on politics, the economy, and other significant national or global events. The response must begin with "# Daily News - [Current Date in full format, e.g., ${new Date().toDateString()}]". After that, include a few concise paragraphs summarizing the main developments, followed by a bullet list of positive events and a bullet list of negative events. Format the entire response in Markdown with clear section headings. Do not include any commentary, follow-up questions, or additional text beyond the news summary itself, as the output will be automatically posted to a Discord server.`;

function suppressEmbeds(text) {
  // Remove the parentheses, wrap URL in <>, then add parentheses  - Literally Just to remove Discord's big fuckass embeds.
  return text.replace(/\(https?:\/\/[^\)]+\)/g, (match) => {
    const url = match.slice(1, -1);
    return `(<${url}>)`;
  });
}

function splitMessage(text, maxLength = 2000) {
  let chunks = [];
  let paragraphs = text.split('\n\n'); 
  let currentChunk = '';

  for (const paragraph of paragraphs) {
    const paragraphWithBreak = paragraph + '\n\n';
    if (paragraphWithBreak.length > maxLength) {

      if (currentChunk) {
        chunks.push(currentChunk.trim());
        currentChunk = '';
      }

      const lines = paragraph.split('\n');
      for (const line of lines) {
        const lineWithBreak = line + '\n';
        if (currentChunk.length + lineWithBreak.length > maxLength) {
          if (currentChunk) chunks.push(currentChunk.trim());
          currentChunk = lineWithBreak;
        } else {
          currentChunk += lineWithBreak;
        }
      }
      currentChunk += '\n'; // add break
    }
    else if (currentChunk.length + paragraphWithBreak.length > maxLength) {
      chunks.push(currentChunk.trim());
      currentChunk = paragraphWithBreak;
    }
    else {
      currentChunk += paragraphWithBreak;
    }
  }

  if (currentChunk.trim()) {
    chunks.push(currentChunk.trim());
  }

  return chunks;
}

client.once("clientReady", async () => {
  console.log(`Ready! Logged in as ${client.user.tag}`);
  const channel = client.channels.cache.get(channelID);
  if (!channel) {
    console.log("channel doesn't exist or bot doesn't have access to channel");
    return;
  }
  let news;
  try {
    const response = await aiAPI.responses.create({
      model: "gpt-5-mini",
      tools: [{ type: "web_search" }],
      input: prompt,
    });
    news = suppressEmbeds(response.output_text ?? JSON.stringify(response, null, 2));
    const dir = path.join(__dirname, "newsMd");
    await fs.mkdir(dir, { recursive: true });
    const safeFilename = new Date().toDateString() + ".md";
    const filePath = path.join(dir, safeFilename);
    await fs.writeFile(filePath, news, "utf8");
    // console.log(news);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
  try {
    const chunks = splitMessage(news, 2000);
    console.log(`Sending ${chunks.length} message chunk(s).`);
    
    for (let i = 0; i < chunks.length; i++) {
      await channel.send(chunks[i]);
      console.log(`Sent chunk ${i + 1}/${chunks.length}`);
      if (i < chunks.length - 1) {
        await new Promise(resolve => setTimeout(resolve, 500));
      }
    }
    console.log("Messages succesfully sent");
  } catch (error) {
    console.error("messages not succesfully sent, here\'s why:", error);
  }
});

client.login(token);