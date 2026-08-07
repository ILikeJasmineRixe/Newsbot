const path = require("path");
const dotenv = require("dotenv");
dotenv.config();
const Anthropic = require("@anthropic-ai/sdk");
const fs = require("fs/promises");

const client = new Anthropic({
    apiKey: process.env["ANTHROPIC_API_KEY"] // This is the default and can be omitted
});

const promptpath = path.join(__dirname, "prompt.md");

(async () => {

    const prompt = await fs.readFile(promptpath, "utf8");



    const message = await client.messages.create({
        max_tokens: 4096,
        system: prompt,
        messages: [{ role: "user", content: "Generate today\'s news breifing." }],
        model: "claude-sonnet-5", // tf you mean their base sdk code is Opus lmfao. I am NOT tryna spend $100 in testing
        tools: [{ type: "web_search_20250305", name: "web_search" }] // `max_uses: #` for limiting count of web searches
    });

    let output = "";
    for (const block of message.content) {
        if (block.type === "text") {
            output += block.text;
        }
    }
    console.log(output);

    const outputDir = path.join(__dirname, "newsMd");
    await fs.mkdir(outputDir);
    const filePath = path.join(outputDir, "output.md");
    await fs.writeFile(filePath, output, "utf8");

})();