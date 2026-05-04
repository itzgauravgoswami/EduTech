import express from 'express'
import { generateLearningPath } from '../controllers/learningPathController.js'

const router = express.Router()

// Generate a learning path based on goal and days
router.post('/generate', generateLearningPath)

export default router
