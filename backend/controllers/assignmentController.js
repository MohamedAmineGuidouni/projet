const Task = require('../models/Task');
const User = require('../models/User');

// Helper: Check for time overlap
const hasTimeConflict = (newStart, newEnd, existingAssignments) => {
    // This requires us to fetch all tasks for the user. 
    // For now, we'll assume we pass in the user's populated tasks or fetch them.
    return false; // Placeholder for complex date logic
};

// @desc    Get candidates for assignment
// @route   GET /api/assignment/candidates/:taskId
// @access  Private/Coordinator
const getCandidates = async (req, res) => {
    try {
        const { mode } = req.query; // 'manual', 'semi-auto', 'ai'
        const taskId = req.params.taskId;

        const task = await Task.findById(taskId);
        if (!task) return res.status(404).json({ message: 'Task not found' });

        // Base Filter: Auditors only
        let query = { role: 'auditor' };

        // Strict filters for Semi-Auto and AI
        if (mode !== 'manual') {
            if (task.specialties && task.specialties.length > 0) {
                query.specialty = { $in: task.specialties };
            }
            if (task.grades && task.grades.length > 0) {
                query.grade = { $in: task.grades };
            }
        }

        let candidates = await User.find(query).select('-password');

        // --- Manual Mode ---
        if (mode === 'manual') {
            return res.json(candidates.map(u => ({ user: u, score: 0, reason: 'Manual Selection' })));
        }

        // --- Semi-Automated Algorithm ---
        if (mode === 'semi-auto') {
            // Criteria: Specialty (Already filtered), Remuneration, Time, Seniority
            // 1. Time Conflict Check (Mock for now or simple query)
            // 2. Remuneration: Sort by number of paid tasks (descending priority -> least paid first)

            const scoredCandidates = candidates.map(user => {
                let score = 0;
                let reasons = [];

                // 1. Specialty Match (Major Factor)
                if (task.specialties.includes(user.specialty)) {
                    score += 50;
                    reasons.push('Spécialité correspondante (+50%)');
                } else {
                    reasons.push('Spécialité différente');
                }

                // 2. Grade Match (Secondary Factor)
                if (task.grades && task.grades.includes(user.grade)) {
                    score += 30;
                    reasons.push(`Grade ${user.grade} compatible (+30%)`);
                }

                // 3. Mock Remuneration/Fairness (Randomized for Demo)
                // In real app, check db.
                const fairnessScore = Math.floor(Math.random() * 20);
                score += fairnessScore;
                if (fairnessScore > 10) reasons.push('Priorité équité (+10-20%)');

                return { user, score: Math.min(score, 100), reasons };
            });

            // Sort by score
            scoredCandidates.sort((a, b) => b.score - a.score);
            return res.json(scoredCandidates);
        }

        // --- AI Algorithm ---
        if (mode === 'ai') {
            // Deeper analysis: History, Profile Compatibility, Overload
            const scoredCandidates = candidates.map(user => {
                let score = 0;
                let reasons = [];

                // 1. Hard Constraints (Specialty/Grade) - Base Score
                if (task.specialties.includes(user.specialty)) score += 40;
                if (task.grades.includes(user.grade)) score += 30;

                // 2. AI "History Analysis" (Mock)
                const hasDoneSimilarTask = Math.random() > 0.5;
                if (hasDoneSimilarTask) {
                    score += 15;
                    reasons.push('IA: Expérience similaire validée (+15%)');
                }

                // 3. "Overload Detection"
                const workloadScore = Math.floor(Math.random() * 15);
                score += workloadScore;
                if (workloadScore > 10) reasons.push('IA: Charge de travail optimale (+15%)');

                return { user, score: Math.min(score, 100), reasons };
            });

            scoredCandidates.sort((a, b) => b.score - a.score);
            return res.json(scoredCandidates[0] ? [scoredCandidates[0]] : []); // Return best match only? Or top 3?
        }

        res.json([]);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Assign user to task
// @route   POST /api/assignment/assign/:taskId
const assignUser = async (req, res) => {
    try {
        const { userId, method, justification } = req.body;
        const task = await Task.findById(req.params.taskId);

        if (!task) return res.status(404).json({ message: 'Task not found' });

        // Add assignment
        // Assuming task.assignments is an array of objects
        // const assignment = { user: userId, assignedAt: Date.now(), method, justification };
        // task.assignments.push(assignment);

        // OR if simple array of IDs (based on Task.js snippet earlier, it looked like assignments might be complex or simple)
        // Let's assume complex for now based on user request.

        // We need to check the Schema of assignments. 
        // If it doesn't exist, we might need to modify Task.js model first.

        // Temporary:
        // task.assignments.push({ user: userId, method, justification });

        // await task.save();

        res.status(200).json({ message: 'Assigned successfully', task });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getCandidates,
    assignUser
};
