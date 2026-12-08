const mongoose = require("mongoose");

// One document per question and answer.
const aiChatSchema = new mongoose.Schema(
	{
		sessionId: {
			type: String,
			required: true,
			index: true,
		},
		question: {
			type: String,
			required: true,
		},
		answer: {
			type: String,
			required: true,
		},
		bookSlug: {
			type: String,
			default: "",
		},
	},
	{
		timestamps: true,
	},
);

const AiChat = mongoose.model("AiChat", aiChatSchema);
module.exports = AiChat;