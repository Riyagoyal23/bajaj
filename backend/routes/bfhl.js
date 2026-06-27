import express from "express";
import { processHierarchy } from "../utils/hierarchyProcessor.js";

const router = express.Router();

router.post("/", (req, res) => {
  try {
    const { data } = req.body;

    if (!Array.isArray(data)) {
      return res.status(400).json({
        error: "data must be an array"
      });
    }

    const result = processHierarchy(data);

    res.status(200).json(result);
  } catch (error) {
    res.status(500).json({
      error: error.message
    });
  }
});

export default router;