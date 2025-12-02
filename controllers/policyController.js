import User from '../models/User.js';
import Policy from '../models/Policy.js';


const searchPolicyByUsername = async (req, res, next) => {
  try {
    const { username } = req.query;

    if (!username) {
      return res.status(400).json({
        success: false,
        message: 'Username is required',
      });
    }

    const result = await User.aggregate([
      {
        $match: {
          firstName: {
            $regex: req.query.username ? req.query.username : '',
            $options: 'i'
          }
        }
      },
      {
        $lookup: {
          from: 'policies',
          localField: '_id',
          foreignField: 'userId',
          pipeline:[
            {
              $lookup: {
                from: 'agents',
                localField: 'agentId',
                foreignField: '_id',
                as: 'agentsDetails',
              }
            },
            {
              $unwind: "$agentsDetails"
            },
            {
              $lookup: {
                from: 'accounts',
                localField: 'accountId',
                foreignField: '_id',
                as: 'accountsDetails',
              }
            },
            {
              $unwind: "$accountsDetails"
            },
            {
              $lookup: {
                from: 'policycarriers',
                localField: 'carrierId',
                foreignField: '_id',
                as: 'policycarriersDetails',
              }
            },
            {
              $unwind: "$policycarriersDetails"
            },
            {
              $lookup: {
                from: 'policycategories',
                localField: 'categoryId',
                foreignField: '_id',
                as: 'policycategoriesDetails',
              }
            },
            {
              $unwind: "$policycategoriesDetails"
            },
            {
              $project:{
                accountName: "$accountsDetails.accountName",
                account_type: "$accountsDetails.account_type",
                agentName: "$agentsDetails.agentName",
                companyName: "$policycarriersDetails.companyName",
                categoryName: "$policycategoriesDetails.categoryName",
                policyNumber: 1,
                policyStartDate: 1,
                policyEndDate: 1,
                premiumAmount: 1,
                status: 1,
              }
            }
          ],
          as: 'policies',
        }
      },
      {
        $project:{
          email: 1,
          address: 1,
          createdAt: 1,
          dateOfBirth: 1,
          firstName: 1,
          gender: 1,
          phone: 1,
          state: 1,
          userType: 1,
          zipCode: 1,
          policies: 1,
        }
      }
    ])

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const getAggregatedPolicies = async (req, res, next) => {
  try {
    const aggregate = Policy.aggregate([
      {
        $group: {
          _id: '$userId',
          totalPolicies: { $sum: 1 },
          activePolicies: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $lte: ['$policyStartDate', '$$NOW'] },
                    { $gte: ['$policyEndDate', '$$NOW'] },
                  ],
                },
                1,
                0,
              ],
            },
          },
          expiredPolicies: {
            $sum: {
              $cond: [
                { $lt: ['$policyEndDate', '$$NOW'] },
                1,
                0,
              ],
            },
          },

          totalPremium: { $sum: '$premiumAmount' },
        },
      },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'userDetails',
        },
      },
      {
        $unwind: {
          path: '$userDetails',
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $project: {
          _id: 0,
          userId: '$_id',
          userName: '$userDetails.firstName',
          userEmail: '$userDetails.email',
          totalPolicies: 1,
          activePolicies: 1,
          expiredPolicies: 1,
          totalPremium: 1,
        },
      },
      { $sort: { totalPolicies: -1 } },
    ]);

    const result = await Policy.aggregatePaginate(aggregate, {
      page: req.query.page ? req.query.page : 1,
      limit: req.query.limit ? req.query.limit : 10,
      sort: {"_id": -1},
    })

    if (result.length === 0) {
      return res.status(200).json({
        success: true,
        message: 'No policy data available',
        data: [],
      });
    }

    res.status(200).json({
      success: true,
      message: 'Aggregated policies by user',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const getAllPolicies = async (req, res, next) => {
  try {

    const aggregate = Policy.aggregate([
      {
        $lookup: {
          from: 'users',
          localField: 'userId',
          foreignField: '_id',
          pipeline: [
            {
              $project: {
                email: 1,
                address: 1,
                createdAt: 1,
                dateOfBirth: 1,
                firstName: 1,
                gender: 1,
                phone: 1,
                state: 1,
                userType: 1,
                zipCode: 1,
              }
            }
          ],
          as: 'userData',
        }
      },
      {
        $lookup: {
          from: 'agents',
          localField: 'agentId',
          foreignField: '_id',
          as: 'agentsDetails',
        }
      },
      {
        $unwind: "$agentsDetails"
      },
      {
        $lookup: {
          from: 'accounts',
          localField: 'accountId',
          foreignField: '_id',
          as: 'accountsDetails',
        }
      },
      {
        $unwind: "$accountsDetails"
      },
      {
        $lookup: {
          from: 'policycarriers',
          localField: 'carrierId',
          foreignField: '_id',
          as: 'policycarriersDetails',
        }
      },
      {
        $unwind: "$policycarriersDetails"
      },
      {
        $lookup: {
          from: 'policycategories',
          localField: 'categoryId',
          foreignField: '_id',
          as: 'policycategoriesDetails',
        }
      },
      {
        $unwind: "$policycategoriesDetails"
      },
      {
        $project: {
          accountName: "$accountsDetails.accountName",
          account_type: "$accountsDetails.account_type",
          agentName: "$agentsDetails.agentName",
          companyName: "$policycarriersDetails.companyName",
          categoryName: "$policycategoriesDetails.categoryName",
          policyNumber: 1,
          policyStartDate: 1,
          policyEndDate: 1,
          premiumAmount: 1,
          status: 1,
          email: "$usersData.email",
          address: "$usersData.address",
          createdAt: "$usersData.createdAt",
          dateOfBirth: "$usersData.dateOfBirth",
          firstName: "$usersData.firstName",
          gender: "$usersData.gender",
          phone: "$usersData.phone",
          state: "$usersData.state",
          userType: "$usersData.userType",
          zipCode: "$usersData.zipCode",
        }
      },
    ])
    const result = await Policy.aggregatePaginate(aggregate, {
      page: req.query.page ? req.query.page : 1,
      limit: req.query.limit ? req.query.limit : 10,
      sort: {"_id": -1},
    })

    res.status(200).json({
      success: true,
      message: 'All policies fetched successfully',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export default {
  searchPolicyByUsername,
  getAggregatedPolicies,
  getAllPolicies,
};