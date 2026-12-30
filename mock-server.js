import express from "express";

const app = express();

// Simulate successful recovery
app.get("/failure", (req, res) => {
    res.status(200).json({
        message: "Service recovered"
    });
});

// Simulate successful recovery
app.get("/timeout", (req, res) => {
    res.status(200).json({
        message: "Service recovered"
    });
});

app.listen(4000, () => {
    console.log("Mock server running on http://localhost:4000");
});