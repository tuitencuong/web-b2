const express = require("express");
const mongoose = require("mongoose");
const User = require("../db/userModel");
const Photo = require("../db/photoModel");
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

router.get("/listWithCounts", async (request, response) => {
	try {
		const [users, photoCounts, commentCounts] = await Promise.all([
			User.find({}, "_id first_name last_name")
				.sort({ first_name: 1, last_name: 1 })
				.lean(),
			Photo.aggregate([{ $group: { _id: "$user_id", count: { $sum: 1 } } }]),
			Photo.aggregate([
				{ $unwind: "$comments" },
				{ $group: { _id: "$comments.user_id", count: { $sum: 1 } } },
			]),
		]);

		const photoCountMap = photoCounts.reduce((accumulator, item) => {
			accumulator[String(item._id)] = item.count;
			return accumulator;
		}, {});

		const commentCountMap = commentCounts.reduce((accumulator, item) => {
			accumulator[String(item._id)] = item.count;
			return accumulator;
		}, {});

		const usersWithCounts = users.map((user) => ({
			_id: user._id,
			first_name: user.first_name,
			last_name: user.last_name,
			photo_count: photoCountMap[String(user._id)] || 0,
			comment_count: commentCountMap[String(user._id)] || 0,
		}));

		return response.status(200).json(usersWithCounts);
	} catch (error) {
		console.error(error);
		return response
			.status(500)
			.json({ message: "Failed to fetch users with counts" });
	}
});

router.get("/:id/comments", async (request, response) => {
	const { id } = request.params;

	if (!mongoose.Types.ObjectId.isValid(id)) {
		return response.status(400).json({ message: "Invalid user id" });
	}

	try {
		const userExists = await User.exists({ _id: id });
		if (!userExists) {
			return response.status(400).json({ message: "User not found" });
		}

		const photos = await Photo.find(
			{ "comments.user_id": id },
			"_id user_id file_name comments",
		).lean();

		const userComments = photos
			.flatMap((photo) =>
				(photo.comments || [])
					.filter((comment) => String(comment.user_id) === String(id))
					.map((comment) => ({
						_id: comment._id,
						comment: comment.comment,
						date_time: comment.date_time,
						photo: {
							_id: photo._id,
							user_id: photo.user_id,
							file_name: photo.file_name,
						},
					})),
			)
			.sort(
				(commentA, commentB) =>
					new Date(commentB.date_time) - new Date(commentA.date_time),
			);

		return response.status(200).json(userComments);
	} catch (error) {
		console.error(error);
		return response.status(500).json({ message: "Failed to fetch comments" });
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