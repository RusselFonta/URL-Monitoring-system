import express from "express";

const app = express();

app.get("/failure", (req, res) => {
    res.status(503).json({
        message: "Service unavailable"
    });
});


app.listen(4000, () => {
    console.log("Mock server running on http://localhost:4000");
});

app.get("/timeout", async (req, res) => {
    await new Promise(resolve => setTimeout(resolve, 10000));

    res.status(200).json({
        message: "Delayed response"
    });
});