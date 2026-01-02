const cron = require('node-cron');
const Task = require('../models/Task');
const Notification = require('../models/Notification');

const startAutoAcceptJob = () => {
    // Run every hour
    cron.schedule('0 * * * *', async () => {
        console.log('Running Auto-Accept Task Job...');
        try {
            const timeThreshold = new Date(Date.now() - 24 * 60 * 60 * 1000); // 24 hours ago

            // Find tasks with pending assignments older than 24h
            const tasks = await Task.find({
                'assignments': {
                    $elemMatch: {
                        status: 'pending',
                        assignedAt: { $lte: timeThreshold }
                    }
                }
            });

            for (const task of tasks) {
                let modified = false;
                for (const assignment of task.assignments) {
                    if (assignment.status === 'pending' && new Date(assignment.assignedAt) <= timeThreshold) {
                        assignment.status = 'accepted'; // Auto-accept
                        modified = true;

                        // Notify the user
                        try {
                            await Notification.create({
                                user: assignment.user,
                                message: `Tâche auto-acceptée (délai 24h dépassé): ${task.name}`,
                                type: 'assignment', // or 'info'
                                link: `/tasks/${task._id}`
                            });

                            // Notify creator?
                            // await Notification.create({ user: task.createdBy, ... })
                        } catch (err) {
                            console.error('Notification error in cron:', err.message);
                        }
                    }
                }

                if (modified) {
                    await task.save();
                    console.log(`Auto-accepted assignments for task: ${task.name}`);
                }
            }

        } catch (error) {
            console.error('Error in Auto-Accept Job:', error);
        }
    });

    console.log('Auto-Accept Job scheduled (Runs every hour).');
};

module.exports = startAutoAcceptJob;
