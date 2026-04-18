const express = require("express");
const mongoose = require("mongoose");
const User = require("../db/userModel");
const router = express.Router();

router.get("/list", async (request, response) => {
	try {
		const users = await User.find({}, "_id first_name last_name")
			.sort({ first_name: 1, last_name: 1 })
			.lean();

		response.status(200).json(users);
	} catch (error) {
		console.error(error);
		response.status(500).json({ message: "Failed to fetch users" });
	}
});

router.get("/:id", async (request, response) => {
	const { id } = request.params;

	if (!mongoose.Types.ObjectId.isValid(id)) {
		return response.status(400).json({ message: "Invalid user id" });
	}

	try {
		const user = await User.findById(
			id,
			"_id first_name last_name location description occupation",
		).lean();

		if (!user) {
			return response.status(400).json({ message: "User not found" });
		}

		return response.status(200).json(user);
	} catch (error) {
		console.error(error);
		return response.status(500).json({ message: "Failed to fetch user" });
	}
});

module.exports = router;