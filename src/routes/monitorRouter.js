import express from 'express';
import {createMonitor, getMonitors,updateMonitor} from "../controllers/monitorController.js"
const Router = express.Router();

Router.post("/", createMonitor)
Router.get("/", getMonitors)
Router.patch("/:id",updateMonitor)

export default Router;