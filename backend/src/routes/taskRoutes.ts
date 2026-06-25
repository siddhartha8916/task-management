import { Router } from 'express';
import { taskController } from '@/controllers/taskController';
import { authenticate } from '@/middleware/authenticate';

const router = Router();

// All task routes require authentication
router.use(authenticate);

router.get('/', taskController.getTasks);
router.post('/', taskController.createTask);
router.get('/stats', taskController.getTaskStats);
router.get('/:id', taskController.getTask);
router.patch('/:id', taskController.updateTask);
router.delete('/:id', taskController.deleteTask);

export { router as taskRouter };
