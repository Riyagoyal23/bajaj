import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import bfhlRoute from "./routes/bfhl.js";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Chitkara Full Stack Engineering Challenge API",
  });
});
app.use("/bfhl", bfhlRoute);

const PORT = process.env.PORT;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});