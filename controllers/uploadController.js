import fs from 'fs';
import path from 'path';
import uniqid from 'uniqid';
import excelToJson from 'convert-excel-to-json';
import { Worker } from 'worker_threads';

// Helper function to run worker thread
const runWorker = (workerPath, workerData) => {
  return new Promise((resolve, reject) => {
    const worker = new Worker(workerPath);
    worker.on('message', resolve);
    worker.on('error', reject);
    worker.on('exit', (code) => {
      if (code !== 0) {
        reject(new Error(`Worker stopped with exit code ${code}`));
      }
    });
    worker.postMessage(workerData);
  });
};

const uploadData = [
  async (req, res) => {
    try {
      if (!req?.files?.file) {
        return res.status(400).json({
          success: false,
          message: 'No file uploaded',
        });
      }

      const file = req.files.file;
      const uploadPath = "uploads/" + uniqid() + ".xlsx";

      file.mv(uploadPath, async (err) => {
        if (err) {
          console.log(err);
          return res.status(400).json({
            success: false,
            message: 'Failed to upload file',
          });
        }

        try {
          const result = excelToJson({
            sourceFile: uploadPath,
            columnToKey: {
              A: "agent",
              B: "userType",
              C: "policy_mode",
              D: "producer",
              E: "policy_number",
              F: "premium_amount_written",
              G: "premium_amount",
              H: "policy_type",
              I: "company_name",
              J: "category_name",
              K: "policy_start_date",
              L: "policy_end_date",
              M: "csr",
              N: "account_name",
              O: "email",
              P: "gender",
              Q: "firstname",
              R: "city",
              S: "account_type",
              T: "phone",
              U: "address",
              V: "state",
              W: "zip",
              X: "dob",
              Y: "primary",
              Z: "Applicant ID",
              AA: "agency_id",
              AB: "hasActive ClientPolicy"
            },
          });

          if (!result.Sheet1 || result.Sheet1.length <= 1) {
            return res.status(400).json({
              success: false,
              message: 'Empty Excel',
            });
          }

          result.Sheet1.shift(); 

          // Divide data into chunks for worker threads
          const numWorkers = 4;
          const chunkSize = Math.ceil(result.Sheet1.length / numWorkers);
          const chunks = [];

          for (let i = 0; i < result.Sheet1.length; i += chunkSize) {
            chunks.push(result.Sheet1.slice(i, i + chunkSize));
          }

          // Run workers in parallel
          const workerPromises = chunks.map((chunk) =>
            runWorker(path.join(__dirname, 'dataProcessingWorker.js'), chunk)
          );

          const results = await Promise.all(workerPromises);
          let totalInserted = 0;

          for (const workerResult of results) {
            totalInserted += workerResult.insertedCount;
          }

          // Clean up uploaded file
          fs.unlink(uploadPath, (err) => {
            if (err) console.log('Error deleting file:', err);
          });

          return res.status(200).json({
            success: true,
            message: `Successfully uploaded ${totalInserted} policies`,
            insertedCount: totalInserted,
          });

        } catch (parseError) {
          console.log('Error parsing Excel:', parseError);
          return res.status(400).json({
            success: false,
            message: 'Failed to parse Excel file',
          });
        }
      });

    } catch (err) {
      console.log(err);
      return res.status(400).json({
        success: false,
        message: 'Failed to upload file',
      });
    }
  },
];

export default {
  uploadData
};
