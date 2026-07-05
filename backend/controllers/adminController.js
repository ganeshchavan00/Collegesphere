const User = require('../models/userModel');
const Event = require('../models/eventModel');

// @desc    Get all data for admin dashboard
// @route   GET /api/admin/dashboard
// @access  Private (Admin)
const getDashboardData = async (req, res) => {
  const students = await User.find({ role: 'student' }).select('-password');
  const organizers = await User.find({ role: 'organizer' }).select('-password');
  const events = await Event.find({}).populate('organizer', 'name collegeName');
  
  // Group by college for hierarchical view
  const colleges = [...new Set(students.map(s => s.collegeName).concat(organizers.map(o => o.collegeName)))];
  
  const hierarchicalData = colleges.map(college => ({
    college,
    students: students.filter(s => s.collegeName === college),
    organizers: organizers.filter(o => o.collegeName === college),
    events: events.filter(e => e.college === college),
  }));

  res.json(hierarchicalData);
};

// @desc    Approve organizer
// @route   PUT /api/admin/approve-organizer/:id
// @access  Private (Admin)
const approveOrganizer = async (req, res) => {
  const user = await User.findById(req.params.id);

  if (user && user.role === 'organizer') {
    user.isApproved = true;
    await user.save();
    res.json({ message: 'Organizer approved' });
  } else {
    res.status(404).json({ message: 'Organizer not found' });
  }
};

// @desc    Delete user (student or organizer)
// @route   DELETE /api/admin/user/:id
// @access  Private (Admin)
const deleteUser = async (req, res) => {
  const user = await User.findById(req.params.id);

  if (user) {
    await user.deleteOne();
    res.json({ message: 'User removed' });
  } else {
    res.status(404).json({ message: 'User not found' });
  }
};

// @desc    Delete event
// @route   DELETE /api/admin/event/:id
// @access  Private (Admin)
const deleteEvent = async (req, res) => {
  const event = await Event.findById(req.params.id);

  if (event) {
    await event.deleteOne();
    res.json({ message: 'Event removed' });
  } else {
    res.status(404).json({ message: 'Event not found' });
  }
};

// @desc    Get all events (all statuses)
// @route   GET /api/admin/events
// @access  Private (Admin)
const getAllEvents = async (req, res) => {
  const events = await Event.find({})
    .populate('organizer', 'name email collegeName organizerDetails')
    .sort({ createdAt: -1 });
  res.json(events);
};

// @desc    Get pending events
// @route   GET /api/admin/events/pending
// @access  Private (Admin)
const getPendingEvents = async (req, res) => {
  const events = await Event.find({ status: 'pending' })
    .populate('organizer', 'name email collegeName organizerDetails')
    .sort({ createdAt: -1 });
  res.json(events);
};

// @desc    Approve event
// @route   PUT /api/admin/events/:id/approve
// @access  Private (Admin)
const approveEvent = async (req, res) => {
  const event = await Event.findById(req.params.id);

  if (!event) {
    return res.status(404).json({ message: 'Event not found' });
  }

  if (event.status === 'approved') {
    return res.status(400).json({ message: 'Event is already approved' });
  }

  event.status = 'approved';
  event.rejectionReason = undefined;
  await event.save();

  res.json({ message: 'Event approved' });
};

// @desc    Reject event
// @route   PUT /api/admin/events/:id/reject
// @access  Private (Admin)
const rejectEvent = async (req, res) => {
  const { rejectionReason } = req.body;
  const event = await Event.findById(req.params.id);

  if (!event) {
    return res.status(404).json({ message: 'Event not found' });
  }

  if (event.status === 'rejected') {
    return res.status(400).json({ message: 'Event is already rejected' });
  }

  if (!rejectionReason || rejectionReason.trim() === '') {
    return res.status(400).json({ message: 'Rejection reason is required' });
  }

  event.status = 'rejected';
  event.rejectionReason = rejectionReason.trim();
  await event.save();

  res.json({ message: 'Event rejected' });
};

// @desc    Get students with department/search filtering
// @route   GET /api/admin/students?department=CSE&search=ganesh
// @access  Private (Admin)
const getStudents = async (req, res) => {
  const { department, search } = req.query;
  const filter = { role: 'student' };

  if (department) {
    filter['studentDetails.branch'] = department;
  }

  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
      { 'studentDetails.rollNo': { $regex: search, $options: 'i' } },
    ];
  }

  const students = await User.find(filter).select('-password').sort({ name: 1 });
  res.json(students);
};

// @desc    Get distinct departments (student branches)
// @route   GET /api/admin/departments
// @access  Private (Admin)
const getDepartments = async (req, res) => {
  const departments = await User.distinct('studentDetails.branch', { role: 'student' });
  const cleaned = departments.filter(Boolean).map(d => d.trim()).filter(Boolean).sort();
  res.json(cleaned);
};

module.exports = {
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
};
