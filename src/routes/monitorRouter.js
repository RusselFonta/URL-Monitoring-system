
import express from 'express';

import {
    createMonitor,
    getMonitors,
    updateMonitor,
    deleteMonitor
} from "../controllers/monitorController.js";

import { monitorEngine } from "../scheduler/monitoryEngine.js";

const Router = express.Router();

Router.post("/", createMonitor);
Router.get("/", getMonitors);
Router.patch("/:id", updateMonitor);
Router.delete("/:id", deleteMonitor);

// Manually trigger monitoring
Router.post("/run", async (req, res) => {
    try {
        await monitorEngine();

        res.status(200).json({
            message: "Monitoring cycle completed"
        });

    } catch (err) {
        console.error("Monitoring route error:", err);

        res.status(500).json({
            message: "Monitoring cycle failed"
        });
    }
});

export default Router;
