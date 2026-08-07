const path = require("path");
const dotenv = require("dotenv");
dotenv.config();
const Anthropic = require("@anthropic-ai/sdk");
const fs = require("fs");
(async () => {

    const client = new Anthropic({
        apiKey: process.env["ANTHROPIC_API_KEY"] // This is the default and can be omitted
    });
    const message = await client.messages.create({
        max_tokens: 1024,
        messages: [{ role: "user", content: "Hello, Claude" }],
        model: "claude-sonnet-5" // tf you mean their base sdk code is Opus lmfao. I am NOT tryna spend $100 in testing
    });

    for (const block of message.content) {
        if (block.type === "text") {
            console.log(block.text);
        }
    }
})();