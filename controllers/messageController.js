import messageScheduler from '../helpers/messageScheduler.js';

const scheduleMessageHandler = async (req, res, next) => {
    try {

        const { message, day, time } = req.body;

        if (!message || !day || !time) {
            return res.status(400).json({
                success: false,
                message: 'message, day, and time are required',
            });
        }

        const scheduleDateTime = new Date(`${day}T${time}`);

        if (isNaN(scheduleDateTime.getTime())) {
            return res.status(400).json({
                success: false,
                message: 'Invalid date or time format. Use YYYY-MM-DD and HH:mm',
            });
        }

        if (scheduleDateTime < new Date()) {
            return res.status(400).json({
                success: false,
                message: 'Schedule time must be in the future',
            });
        }

        const messageId = 'msg_' + Date.now();

        // Schedule the message
        const scheduled = messageScheduler.scheduleMessage(messageId, scheduleDateTime, message);

        if (!scheduled) {
            throw new Error('Failed to schedule message');
        }

        res.status(201).json({
            success: true,
            message: 'Message scheduled successfully',
            data: {
                messageId,
                scheduledFor: scheduleDateTime,
            },
        });
    } catch (error) {
        next(error);
    }
};

export default {
    scheduleMessageHandler,
};