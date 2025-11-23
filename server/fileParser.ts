import { readFile } from 'fs/promises';
import path from 'path';
import { createRequire } from 'module';
import * as officeParser from 'officeparser';

const require = createRequire(import.meta.url);
const pdfParseModule = require('pdf-parse');
const pdfParse = pdfParseModule.default || pdfParseModule;
const XLSX = require('xlsx');

export interface ParsedFileResult {
  text: string;
  fileName: string;
  fileType: 'pdf' | 'pptx' | 'excel';
}

/**
 * Parse PDF file and extract text content
 */
export async function parsePDF(filePath: string): Promise<string> {
  try {
    const dataBuffer = await readFile(filePath);
    const data = await pdfParse(dataBuffer);
    
    // Extract text from all pages
    let fullText = '';
    if (data.text) {
      fullText = data.text;
    } else if (data.version && typeof pdfParse.version !== 'undefined') {
      // Fallback: try to extract from pages
      for (let i = 1; i <= data.numpages; i++) {
        fullText += `\n--- Page ${i} ---\n`;
      }
    }
    
    return fullText || 'Unable to extract text from PDF';
  } catch (error) {
    console.error('Error parsing PDF:', error);
    throw new Error('Failed to parse PDF file');
  }
}

/**
 * Parse PPTX file and extract text content using officeparser
 */
export async function parsePPTX(filePath: string): Promise<string> {
  try {
    const text = await officeParser.parseOfficeAsync(filePath, {
      newlineDelimiter: "\n",
      ignoreNotes: false,
    });
    return text;
  } catch (error) {
    console.error('Error parsing PPTX:', error);
    throw new Error('Failed to parse PPTX file');
  }
}

/**
 * Parse Excel file and extract data as text
 */
export async function parseExcel(filePath: string): Promise<string> {
  try {
    const buffer = await readFile(filePath);
    const workbook = XLSX.read(buffer, { type: 'buffer' });
    
    let fullText = 'Excel Spreadsheet Data:\n';
    
    for (const sheetName of workbook.SheetNames) {
      const sheet = workbook.Sheets[sheetName];
      fullText += `\n--- Sheet: ${sheetName} ---\n`;
      
      const jsonData = XLSX.utils.sheet_to_json(sheet);
      for (const row of jsonData) {
        for (const [key, value] of Object.entries(row)) {
          fullText += `${key}: ${value}\n`;
        }
        fullText += '\n';
      }
    }
    
    return fullText || 'Unable to extract data from Excel file';
  } catch (error) {
    console.error('Error parsing Excel:', error);
    throw new Error('Failed to parse Excel file');
  }
}

/**
 * Main file parser that detects type and calls appropriate parser
 */
export async function parseFile(filePath: string, originalName: string): Promise<ParsedFileResult> {
  const ext = path.extname(originalName).toLowerCase();
  
  let text: string;
  let fileType: 'pdf' | 'pptx' | 'excel';
  
  if (ext === '.pdf') {
    text = await parsePDF(filePath);
    fileType = 'pdf';
  } else if (ext === '.pptx') {
    text = await parsePPTX(filePath);
    fileType = 'pptx';
  } else if (ext === '.xlsx' || ext === '.xls') {
    text = await parseExcel(filePath);
    fileType = 'excel';
  } else {
    throw new Error(`Unsupported file type: ${ext}`);
  }
  
  return {
    text,
    fileName: originalName,
    fileType
  };
}
