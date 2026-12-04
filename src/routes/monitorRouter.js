import express from 'express';
import {createMonitor, getMonitors} from "../controllers/monitorController.js"
const Router = express.Router();

Router.post("/", createMonitor)
Router.get("/", getMonitors)

export default Router;