import { readFile } from 'fs/promises';
import path from 'path';
import { createRequire } from 'module';
import * as officeParser from 'officeparser';

const require = createRequire(import.meta.url);
const pdfParse = require('pdf-parse');

export interface ParsedFileResult {
  text: string;
  fileName: string;
  fileType: 'pdf' | 'pptx';
}

/**
 * Parse PDF file and extract text content
 */
export async function parsePDF(filePath: string): Promise<string> {
  try {
    const dataBuffer = await readFile(filePath);
    const data = await pdfParse(dataBuffer);
    return data.text;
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
 * Main file parser that detects type and calls appropriate parser
 */
export async function parseFile(filePath: string, originalName: string): Promise<ParsedFileResult> {
  const ext = path.extname(originalName).toLowerCase();
  
  let text: string;
  let fileType: 'pdf' | 'pptx';
  
  if (ext === '.pdf') {
    text = await parsePDF(filePath);
    fileType = 'pdf';
  } else if (ext === '.pptx') {
    text = await parsePPTX(filePath);
    fileType = 'pptx';
  } else {
    throw new Error(`Unsupported file type: ${ext}`);
  }
  
  return {
    text,
    fileName: originalName,
    fileType
  };
}
