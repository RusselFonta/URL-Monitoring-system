import express from 'express';
import createMonitor from "../controllers/monitorController.js"
const Router = express.Router();

Router.post("/", createMonitor)

export default Router;