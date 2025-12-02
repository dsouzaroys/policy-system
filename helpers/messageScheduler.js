// helpers/messageScheduler.js
import Queue from 'bull';
import Message from '../models/message.js';

const messageQueue = new Queue('scheduled-messages', {
    redis: {
        host: process.env.REDIS_HOST,
        port: process.env.REDIS_PORT,
        password: process.env.REDIS_PASSWORD,
    },
});

// Process messages when they are due
messageQueue.process(async (job) => {
    try {
        const { messageId, messageContent } = job.data;

        console.log(`Processing message ${messageId}: ${messageContent}`);

        await Message.create({
            messageId,
            content: messageContent,
            scheduledFor: new Date(),
            status: 'sent',
            sentAt: new Date(),
            createdAt: new Date(),
        });

        console.log(`Message ${messageId} saved to database`);
        return { success: true, messageId };
    } catch (error) {
        console.error('Error processing scheduled message:', error);
        throw error;
    }
});

const scheduleMessage = async (messageId, scheduleTime, messageContent) => {
    try {
        const delay = scheduleTime.getTime() - Date.now();

        if (delay < 0) {
            throw new Error('Schedule time must be in the future');
        }

        await messageQueue.add(
            { messageId, messageContent },
            {
                delay,
                attempts: 3,
                backoff: {
                    type: 'exponential',
                    delay: 2000,
                },
                removeOnComplete: true,
            }
        );

        console.log(`Message ${messageId} added to queue with delay ${delay}ms`);
        return true;
    } catch (error) {
        console.error('Error scheduling message:', error);
        return false;
    }
};

export default {
    scheduleMessage,
};