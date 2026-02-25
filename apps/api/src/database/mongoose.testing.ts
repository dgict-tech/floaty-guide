import { MongoMemoryServer } from 'mongodb-memory-server';
import * as mongoose from 'mongoose';

export const rootMongooseTestModule = (options = {}) => {
  return {
    module: 'TestMongooseModule',
    imports: [],
  };
};

let mongoServer: MongoMemoryServer;

export const closeInMongodConnection = async () => {
  if (mongoServer) await mongoServer.stop();
  if (mongoose.connection.readyState === 1) {
    await mongoose.disconnect();
  }
};

export const setupMongoTestServer = async () => {
  mongoServer = await MongoMemoryServer.create();
  const mongoUri = mongoServer.getUri();
  return mongoUri;
};
