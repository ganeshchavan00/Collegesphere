const express = require('express');
const router = express.Router();
const {
  getDashboardData,
  approveOrganizer,
  deleteUser,
  deleteEvent,
  getAllEvents,
  getPendingEvents,
  approveEvent,
  rejectEvent,
  getStudents,
  getDepartments,
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.use(protect);
router.use(authorize('admin'));

router.get('/dashboard', getDashboardData);
router.get('/events', getAllEvents);
router.get('/events/pending', getPendingEvents);
router.put('/events/:id/approve', approveEvent);
router.put('/events/:id/reject', rejectEvent);
router.get('/students', getStudents);
router.get('/departments', getDepartments);
router.put('/approve-organizer/:id', approveOrganizer);
router.delete('/user/:id', deleteUser);
router.delete('/event/:id', deleteEvent);

module.exports = router;
