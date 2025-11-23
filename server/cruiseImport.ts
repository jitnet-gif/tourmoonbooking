import multer from 'multer';
import path from 'path';
import fs from 'fs/promises';
import { parseFile } from './fileParser';
import { extractCruiseData, type ExtractedCruiseData } from './aiExtractor';

// Configure multer for file upload
const storage = multer.diskStorage({
  destination: async (req, file, cb) => {
    const uploadDir = 'uploads/cruise-source-files';
    try {
      await fs.mkdir(uploadDir, { recursive: true });
      cb(null, uploadDir);
    } catch (error) {
      cb(error as Error, uploadDir);
    }
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const fileFilter = (req: any, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  const allowedExtensions = ['.pdf', '.pptx', '.xlsx', '.xls'];
  const ext = path.extname(file.originalname).toLowerCase();
  
  if (allowedExtensions.includes(ext)) {
    cb(null, true);
  } else {
    cb(new Error('Only PDF, PPTX, and Excel files are allowed'));
  }
};

export const upload = multer({ 
  storage,
  fileFilter,
  limits: {
    fileSize: 100 * 1024 * 1024 // 100MB limit
  }
});

/**
 * Process uploaded cruise file: parse and extract structured data
 */
export async function processCruiseFile(filePath: string, originalName: string): Promise<ExtractedCruiseData> {
  try {
    // Step 1: Parse file to extract text
    const parsedResult = await parseFile(filePath, originalName);
    console.log(`Extracted ${parsedResult.text.length} characters from ${parsedResult.fileType} file`);
    
    // Step 2: Use AI to extract structured data
    const extractedData = await extractCruiseData(parsedResult.text);
    console.log('Successfully extracted cruise data:', extractedData.cruiseName);
    
    return extractedData;
  } catch (error) {
    console.error('Error processing cruise file:', error);
    throw error;
  } finally {
    // Clean up uploaded file
    try {
      await fs.unlink(filePath);
      console.log('Cleaned up uploaded file:', filePath);
    } catch (cleanupError) {
      console.error('Error cleaning up file:', cleanupError);
    }
  }
}
