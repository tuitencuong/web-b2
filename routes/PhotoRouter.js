const express = require("express");
const mongoose = require("mongoose");
const Photo = require("../db/photoModel");
const User = require("../db/userModel");
const router = express.Router();

router.get("/:id", async (request, response) => {
	const { id } = request.params;

	if (!mongoose.Types.ObjectId.isValid(id)) {
		return response.status(400).json({ message: "Invalid user id" });
	}

	try {
		const [userExists, photos] = await Promise.all([
			User.exists({ _id: id }),
			Photo.find({ user_id: id }, "_id user_id comments file_name date_time")
				.sort({ date_time: -1 })
				.lean(),
		]);

		if (!userExists) {
			return response.status(400).json({ message: "User not found" });
		}

		const commenterIds = [
			...new Set(
				photos
					.flatMap((photo) => photo.comments || [])
					.map((comment) => String(comment.user_id))
					.filter(Boolean),
			),
		];

		let commenterMap = {};

		if (commenterIds.length > 0) {
			const commenters = await User.find(
				{ _id: { $in: commenterIds } },
				"_id first_name last_name",
			).lean();

			commenterMap = commenters.reduce((accumulator, user) => {
				accumulator[String(user._id)] = {
					_id: user._id,
					first_name: user.first_name,
					last_name: user.last_name,
				};
				return accumulator;
			}, {});
		}

		const responsePayload = photos.map((photo) => ({
			_id: photo._id,
			user_id: photo.user_id,
			file_name: photo.file_name,
			date_time: photo.date_time,
			comments: (photo.comments || []).map((comment) => ({
				_id: comment._id,
				comment: comment.comment,
				date_time: comment.date_time,
				user: commenterMap[String(comment.user_id)] || null,
			})),
		}));

		return response.status(200).json(responsePayload);
	} catch (error) {
		console.error(error);
		return response.status(500).json({ message: "Failed to fetch photos" });
	}
});

module.exports = router;
