import { parentPort } from 'worker_threads';
import mongoose from 'mongoose';

/** Import models */
import Agent from '../models/Agent.js';
import User from '../models/User.js';
import Policy from '../models/Policy.js';
import PolicyCategory from '../models/PolicyCategory.js';
import PolicyCarrier from '../models/PolicyCarrier.js';
import Account from '../models/Account.js';

const MONGODB_URI = process.env.MONGODB_URI;

// Function to connect to MongoDB
const connectDB = async () => {
  try {
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(MONGODB_URI);
      console.log('Worker connected to MongoDB');
    }
  } catch (err) {
    console.log('MongoDB connection error in worker:', err);
    throw err;
  }
};

parentPort.on('message', async (rows) => {
  try {
    await connectDB();

    // Maps to track duplicates within this worker
    const agentMap = new Map();
    const categoryMap = new Map();
    const carrierMap = new Map();
    const accountMap = new Map();
    const userMap = new Map();

    const insertedPolicies = [];

    for (const row of rows) {
      try {
        // Handle Agent
        let agentId;
        if (!agentMap.has(row.agent)) {
          const agentData = await Agent.findOneAndUpdate(
            { agentName: row.agent },
            { agentName: row.agent },
            { upsert: true, new: true }
          );
          agentMap.set(row.agent, agentData._id);
        }
        agentId = agentMap.get(row.agent);

        // Handle PolicyCategory
        let categoryId;
        if (!categoryMap.has(row.category_name)) {
          const category = await PolicyCategory.findOneAndUpdate(
            { categoryName: row.category_name },
            { categoryName: row.category_name },
            { upsert: true, new: true }
          );
          categoryMap.set(row.category_name, category._id);
        }
        categoryId = categoryMap.get(row.category_name);

        // Handle PolicyCarrier
        let carrierId;
        if (!carrierMap.has(row.company_name)) {
          const carrier = await PolicyCarrier.findOneAndUpdate(
            { companyName: row.company_name },
            { companyName: row.company_name },
            { upsert: true, new: true }
          );
          carrierMap.set(row.company_name, carrier._id);
        }
        carrierId = carrierMap.get(row.company_name);

        // Handle Account
        let accountId;
        const accountKey = `${row.account_name}-${row.account_type}`;
        if (!accountMap.has(accountKey)) {
          const account = await Account.findOneAndUpdate(
            {
              accountName: row.account_name,
              account_type: row.account_type
            },
            {
              accountName: row.account_name,
              account_type: row.account_type
            },
            { upsert: true, new: true }
          );
          accountMap.set(accountKey, account._id);
        }
        accountId = accountMap.get(accountKey);

        // Handle User
        let userId;
        if (!userMap.has(row.email)) {
          const user = await User.findOneAndUpdate(
            { email: row.email },
            {
              firstName: row.firstname,
              dateOfBirth: row.dob,
              address: row.address,
              phone: row.phone,
              state: row.state,
              zipCode: row.zip,
              email: row.email,
              gender: row.gender,
              userType: row.userType,
            },
            { upsert: true, new: true }
          );
          userMap.set(row.email, user._id);
        }
        userId = userMap.get(row.email);

        // Create Policy with objectIds
        const policy = new Policy({
          policyNumber: row.policy_number,
          policyStartDate: row.policy_start_date,
          policyEndDate: row.policy_end_date,
          premiumAmount: row.premium_amount,
          premiumAmountWritten: row.premium_amount_written,
          policyType: row.policy_type,
          policyMode: row.policy_mode,
          csr: row.csr,
          agentId: agentId,
          userId: userId,
          categoryId: categoryId,
          carrierId: carrierId,
          accountId: accountId,
        });

        const savedPolicy = await policy.save();
        insertedPolicies.push(savedPolicy);

      } catch (rowError) {
        console.log('Error processing row in worker:', rowError.message);
        continue;
      }
    }

    parentPort.postMessage({
      insertedCount: insertedPolicies.length,
      success: true,
    });

  } catch (err) {
    console.log('Worker error:', err.message);
    parentPort.postMessage({
      insertedCount: 0,
      success: false,
      error: err.message,
    });
  }
});