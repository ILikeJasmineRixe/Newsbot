require('dotenv').config();
const { Client, GatewayIntentBits } = require('discord.js');
let token = process.env.DISCORD_BOT_TOKEN;
let channelID = process.env.CHANNEL_ID;

let testMessage = "Test" /* Checking if message sends through.
                        If successful, the main file will
                        just have the OpenAI response work
                        as the message */

const client = new Client(
    {
        intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages] 
    }
);

client.once('clientReady', async () => {
    console.log(`Ready! Logged in as ${client.user.tag}`);
    const channel = client.channels.cache.get(channelID);

    if (!channel) {
        console.log("Channel not found or bot lacks access.");
        return;
    }

    try {
        await channel.send(testMessage);
        console.log("Message sent successfully.");
    } catch (error) {
        console.error("Failed to send message:", error);
    }
});


client.login(token);
