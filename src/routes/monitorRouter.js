import express from 'express';
import {createMonitor, getMonitors,updateMonitor, deleteMonitor} from "../controllers/monitorController.js"
const Router = express.Router();

Router.post("/", createMonitor)
Router.get("/", getMonitors)
Router.patch("/:id",updateMonitor)
Router.delete("/:id", deleteMonitor)

export default Router;