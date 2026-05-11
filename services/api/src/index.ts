import "dotenv/config";
import express from "express";
import dataRouter from "./routes/data";

const app = express();
const PORT = process.env.PORT || 8080;

app.use(express.json());

app.listen(PORT, () => {
    console.log("Server is running on port " + PORT);
});

app.get("/", (req, res) => {
    res.json({ message: "Hello World!" });
});

app.use("/data", dataRouter);

app.get("/health", (req, res) => {
    res.json({ status: "OK" });
});
