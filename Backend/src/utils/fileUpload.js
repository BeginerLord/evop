import { createWriteStream } from 'fs';
import { pipeline } from 'stream';
import { promisify } from 'util';
import path from 'path';
import fs from 'fs/promises';

const pump = promisify(pipeline);

export const saveFile = async (file, uploadPath = './uploads') => {
  try {
    // Ensure upload directory exists
    await fs.mkdir(uploadPath, { recursive: true });

    const timestamp = Date.now();
    const randomString = Math.random().toString(36).substring(7);
    const extension = path.extname(file.filename);
    const fileName = `${timestamp}-${randomString}${extension}`;
    const filePath = path.join(uploadPath, fileName);

    await pump(file.file, createWriteStream(filePath));

    return {
      fileName,
      filePath,
      originalName: file.filename,
      mimetype: file.mimetype,
      size: file.file.bytesRead
    };
  } catch (error) {
    throw new Error(`File upload failed: ${error.message}`);
  }
};

export const deleteFile = async (filePath) => {
  try {
    await fs.unlink(filePath);
  } catch (error) {
    console.error('Error deleting file:', error);
  }
};