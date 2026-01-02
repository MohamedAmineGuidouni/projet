const Task = require('../models/Task');
const Notification = require('../models/Notification');
const path = require('path');
const fs = require('fs');

// @desc    Get all tasks
// @route   GET /api/tasks
// @access  Private
const getTasks = async (req, res) => {
    try {
        const tasks = await Task.find({})
            .populate('assignments.user', 'username email')
            .populate('createdBy', 'username');
        res.status(200).json(tasks);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get single task
// @route   GET /api/tasks/:id
// @access  Private
const getTaskById = async (req, res) => {
    try {
        const task = await Task.findById(req.params.id)
            .populate('assignments.user', 'username email')
            .populate('createdBy', 'username');

        if (task) {
            res.status(200).json(task);
        } else {
            res.status(404).json({ message: 'Task not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Create a task
// @route   POST /api/tasks
// @access  Private/Coordinator
const createTask = async (req, res) => {
    try {
        const {
            name, description, type, startDate, endDate, isPaid,
            specialties, grades, needsVehicle, direction, capacity, scope
        } = req.body;

        // Handle file upload
        let pdfFile = null;
        if (req.file) {
            // Store relative path: uploads/filename
            pdfFile = 'uploads/' + req.file.filename;
        }

        const task = await Task.create({
            name,
            description,
            type,
            startDate,
            endDate,
            isPaid: isPaid === 'true' || isPaid === true, // handle form-data boolean
            needsVehicle: needsVehicle === 'true' || needsVehicle === true,
            specialties: specialties ? (Array.isArray(specialties) ? specialties : specialties.split(',')) : [],
            grades: grades ? (Array.isArray(grades) ? grades : grades.split(',')) : [],
            direction,
            scope,
            capacity: parseInt(capacity),
            pdfFile,
            createdBy: req.user._id
        });

        res.status(201).json(task);
    } catch (error) {
        console.error("Create Task Error:", error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update a task
// @route   PUT /api/tasks/:id
// @access  Private/Coordinator
const updateTask = async (req, res) => {
    try {
        const task = await Task.findById(req.params.id);

        if (!task) {
            return res.status(404).json({ message: 'Task not found' });
        }

        // Only update allowed fields
        // Checking if file was re-uploaded
        if (req.file) {
            // Delete old file if exists
            if (task.pdfFile && fs.existsSync(task.pdfFile)) {
                fs.unlinkSync(task.pdfFile);
            }
            task.pdfFile = req.file.path;
        }

        const updatedTask = await Task.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true
        });

        res.status(200).json(updatedTask);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// @desc    Delete a task
// @route   DELETE /api/tasks/:id
// @access  Private/Coordinator
const deleteTask = async (req, res) => {
    try {
        const task = await Task.findById(req.params.id);

        if (!task) {
            return res.status(404).json({ message: 'Task not found' });
        }

        if (task.pdfFile && fs.existsSync(task.pdfFile)) {
            fs.unlinkSync(task.pdfFile);
        }

        await task.deleteOne();
        res.status(200).json({ message: 'Task deleted' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Assign user to task (Manual)
// @route   POST /api/tasks/:id/assign
// @access  Private/Coordinator
const assignTask = async (req, res) => {
    const { userId } = req.body;
    try {
        const task = await Task.findById(req.params.id);
        if (!task) {
            return res.status(404).json({ message: 'Task not found' });
        }

        // Check if already assigned
        const isAssigned = task.assignments.find(a => a.user.toString() === userId);
        if (isAssigned) {
            return res.status(400).json({ message: 'User already assigned' });
        }

        // Check capacity
        const acceptedCount = task.assignments.filter(a => a.status === 'accepted').length;
        if (acceptedCount >= task.capacity) {
            return res.status(400).json({ message: 'Task is full' });
        }

        task.assignments.push({ user: userId, status: 'pending' });
        await task.save();

        // Create notification (fail-safe)
        try {
            await Notification.create({
                user: userId,
                message: `You have been assigned to task: ${task.name}`,
                type: 'assignment',
                link: `/tasks/${task._id}`
            });
        } catch (notifError) {
            console.error('Notification creation failed:', notifError.message);
        }

        res.status(200).json(task);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// @desc    Respond to task assignment
// @route   PUT /api/tasks/:id/respond
// @access  Private (Auditor)
const respondToTask = async (req, res) => {
    const { status, justification, delegatedTo } = req.body; // status: accepted, refused, delegated
    try {
        const task = await Task.findById(req.params.id);
        if (!task) {
            return res.status(404).json({ message: 'Task not found' });
        }

        const assignmentIndex = task.assignments.findIndex(a => a.user.toString() === req.user.id);
        if (assignmentIndex === -1) {
            return res.status(400).json({ message: 'You are not assigned to this task' });
        }

        if (status === 'delegated' && !delegatedTo) {
            return res.status(400).json({ message: 'Delegation requires a target user' });
        }

        task.assignments[assignmentIndex].status = status;
        if (justification) task.assignments[assignmentIndex].justification = justification;
        if (delegatedTo) {
            task.assignments[assignmentIndex].delegatedTo = delegatedTo;
            // Add the delegated user as pending? Or wait for their confirm?
            // Simplification: Add new assignment for delegated user
            const exists = task.assignments.find(a => a.user.toString() === delegatedTo);
            if (!exists) {
                task.assignments.push({ user: delegatedTo, status: 'pending' });
            }
        }

        await task.save();

        // Create notification (fail-safe)
        try {
            await Notification.create({
                user: task.createdBy,
                message: `${req.user.name || req.user.username || 'User'} has ${status} task: ${task.name}`,
                type: status === 'accepted' ? 'info' : 'alert',
                link: `/tasks/${task._id}`
            });
        } catch (notifError) {
            console.error('Notification creation failed:', notifError.message);
        }

        res.status(200).json(task);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// @desc    Get assignment suggestions (Semi-Auto/AI)
// @route   GET /api/tasks/:id/suggestions
// @access  Private/Coordinator
const getSuggestions = async (req, res) => {
    try {
        const task = await Task.findById(req.params.id);
        if (!task) return res.status(404).json({ message: 'Task not found' });

        const User = require('../models/User');

        // 1. Filter by Specialty
        let query = {
            role: 'auditor'
        };

        if (task.specialties && task.specialties.length > 0) {
            query.specialty = { $in: task.specialties };
        }

        // 2. Filter by Grade
        if (task.grades && task.grades.length > 0) {
            query.grade = { $in: task.grades };
        }

        const candidates = await User.find(query);

        // 3. Check Availability (Interference)
        const suggestions = [];

        for (let user of candidates) {
            // Check if user has other accepted tasks during this period
            const conflicts = await Task.find({
                'assignments': {
                    $elemMatch: {
                        user: user._id,
                        status: 'accepted'
                    }
                },
                $or: [
                    { startDate: { $lte: task.endDate }, endDate: { $gte: task.startDate } } // Overlap
                ]
            });

            if (conflicts.length === 0) {
                // Score can be added here based on equity, previous assignments, etc.
                suggestions.push({ user, score: 100 });
            }
        }

        res.status(200).json(suggestions);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getTasks,
    getTaskById,
    createTask,
    updateTask,
    deleteTask,
    assignTask,
    respondToTask,
    getSuggestions
};
