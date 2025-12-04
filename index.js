require("dotenv").config();
const {
    Client,
    GatewayIntentBits,
    EmbedBuilder,
    ActionRowBuilder,
    StringSelectMenuBuilder,
    ButtonBuilder,
    ButtonStyle,
    PermissionsBitField
} = require("discord.js");

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.MessageContent
    ]
});

client.once("ready", () => {
    console.log(`Bot is online as ${client.user.tag}`);
});

// ───────────────────────────────────────────
// פאנל פתיחת טיקט
// ───────────────────────────────────────────
client.on("ready", async () => {
    const channel = await client.channels.fetch(process.env.CHANNEL_ID);
    if (!channel) return;

    const embed = new EmbedBuilder()
        .setTitle("🎫 Steal City — פתיחת טיקט")
        .setDescription("בחר את סוג הטיקט הרצוי:")
        .setColor("#d99a6c")
        .setImage("https://i.imgur.com/9WlqXG9.jpeg")
        .setFooter({ text: "Steal City | Crime Server" });

    const menu = new ActionRowBuilder().addComponents(
        new StringSelectMenuBuilder()
            .setCustomId("open_ticket")
            .setPlaceholder("בחר סוג טיקט…")
            .addOptions([
                {
                    label: "תלונה על שחקן",
                    description: "דיווח על שחקן אחר",
                    value: "player_report",
                    emoji: "🧑‍⚖️"
                },
                {
                    label: "תלונה על הרחקה מפשע",
                    description: "ערעור על באן/הרחקה",
                    value: "crime_ban",
                    emoji: "🚫"
                },
                {
                    label: "שאלה",
                    description: "פתיחת שאלה לצוות",
                    value: "question",
                    emoji: "❓"
                }
            ])
    );

    await channel.send({ embeds: [embed], components: [menu] });
});

// ───────────────────────────────────────────
// פתיחת טיקט
// ───────────────────────────────────────────
client.on("interactionCreate", async (interaction) => {
    if (interaction.isStringSelectMenu() && interaction.customId === "open_ticket") {
        
        const category = interaction.guild.channels.cache.get(process.env.CATEGORY_ID);
        if (!category) return interaction.reply({ content: "Category not found!", ephemeral: true });

        const type = interaction.values[0];
        let ticketName = "";
        let ticketTitle = "";

        if (type === "player_report") {
            ticketName = `report-${interaction.user.username}`;
            ticketTitle = "🧑‍⚖️ תלונה על שחקן";
        }
        if (type === "crime_ban") {
            ticketName = `crimeban-${interaction.user.username}`;
            ticketTitle = "🚫 תלונה על הרחקה מפשע";
        }
        if (type === "question") {
            ticketName = `question-${interaction.user.username}`;
            ticketTitle = "❓ שאלה לצוות";
        }

        // יצירת ערוץ טיקט
        const ticket = await interaction.guild.channels.create({
            name: ticketName,
            type: 0,
            parent: category.id,
            permissionOverwrites: [
                {
                    id: interaction.guild.id,
                    deny: [PermissionsBitField.Flags.ViewChannel]
                },
                {
                    id: interaction.user.id,
                    allow: [
                        PermissionsBitField.Flags.ViewChannel,
                        PermissionsBitField.Flags.SendMessages,
                        PermissionsBitField.Flags.ReadMessageHistory
                    ]
                }
            ]
        });

        const embed = new EmbedBuilder()
            .setTitle(ticketTitle)
            .setDescription("פרט כאן את הבעיה / שאלה שלך ונציג צוות יטפל בכך ✦")
            .setColor("#d99a6c");

        const closeBtn = new ActionRowBuilder().addComponents(
            new ButtonBuilder()
                .setCustomId("close_ticket")
                .setLabel("🔒 סגור טיקט")
                .setStyle(ButtonStyle.Danger)
        );

        await ticket.send({
            content: `<@${interaction.user.id}>`,
            embeds: [embed],
            components: [closeBtn]
        });

        return interaction.reply({ content: `הטיקט שלך נפתח: <#${ticket.id}>`, ephemeral: true });
    }

    // ───────────────────────────────────────────
    // כפתור סגירת טיקט
    // ───────────────────────────────────────────
    if (interaction.isButton() && interaction.customId === "close_ticket") {

        await interaction.reply({
            content: "🔒 הטיקט ננעל. יימחק תוך 5 שניות...",
            ephemeral: true
        });

        // מניעת גישה
        await interaction.channel.permissionOverwrites.edit(interaction.guild.id, {
            ViewChannel: false
        });

        // מחיקה
        setTimeout(() => {
            interaction.channel.delete().catch(() => {});
        }, 5000);
    }
});

client.login(process.env.TOKEN);