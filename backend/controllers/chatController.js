const Message = require('../models/Message');
const Notification = require('../models/Notification');

// @desc    Get messages (either DM or Task Chat)
// @route   GET /api/chat
// @access  Private
const getMessages = async (req, res) => {
    const { taskId, userId } = req.query;
    try {
        let query = {};
        if (taskId) {
            query.task = taskId;
        } else if (userId) {
            // DM logic: messages between req.user and userId
            query = {
                $or: [
                    { sender: req.user.id, receiver: userId },
                    { sender: userId, receiver: req.user.id }
                ]
            };
        } else {
            return res.status(400).json({ message: 'Provide taskId or userId' });
        }

        const messages = await Message.find(query)
            .populate('sender', 'username profilePicture')
            .sort({ createdAt: 1 });

        res.status(200).json(messages);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Send a message
// @route   POST /api/chat
// @access  Private
const sendMessage = async (req, res) => {
    const { receiverId, taskId, content } = req.body;
    try {
        const message = await Message.create({
            sender: req.user.id,
            receiver: receiverId,
            task: taskId,
            content
        });

        const populatedMessage = await message.populate('sender', 'username profilePicture');

        // Create notification for receiver
        await Notification.create({
            user: receiverId,
            message: `New message from ${req.user.name || req.user.username}`,
            type: 'message',
            link: taskId ? `/tasks/${taskId}` : '/chat'
        });

        res.status(201).json(populatedMessage);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

module.exports = { getMessages, sendMessage };
