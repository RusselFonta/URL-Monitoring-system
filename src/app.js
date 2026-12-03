import express from "express";
import Router from "./routes/monitorRouter.js"

const app = express();

app.use(express.json());

app.use("/monitors", Router)

app.get("/health", (req, res) => {
  res.status(200).json({
    status: "Sucsess",
    message: "URL Monitory API is running ",
  });
});

export default app;
