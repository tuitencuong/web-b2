const express = require("express");
const app = express();
const cors = require("cors");
const dbConnect = require("./db/dbConnect");
const UserRouter = require("./routes/UserRouter");
const PhotoRouter = require("./routes/PhotoRouter");

const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());
app.use("/user", UserRouter);
app.use("/photosOfUser", PhotoRouter);

app.get("/", (request, response) => {
  response.send({ message: "Hello from photo-sharing app API!" });
});

async function startServer() {
  try {
    await dbConnect();
    app.listen(PORT, () => {
      console.log(`server listening on port ${PORT}`);
    });
  } catch (error) {
    console.error("Cannot start server without database connection", error);
    process.exit(1);
  }
}

startServer();
