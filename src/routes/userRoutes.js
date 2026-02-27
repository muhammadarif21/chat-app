import express from "express";
import db from "../config/db.js";
import { getUserById } from "../controllers/userController.js";


const router = express.Router();

router.get("/", (req, res) => {
  db.query("SELECT id, name FROM users", (err, result) => {
    if (err) return res.status(500).json(err);
    res.json(result);
  });
});

router.get("/:id", getUserById);

export default router;