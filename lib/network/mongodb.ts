import { Db, MongoClient } from 'mongodb';

declare global {
  var __networkMongoClientPromise: Promise<MongoClient> | undefined;
}

function getMongoUri(): string {
  const uri = process.env.MONGODB_URL || process.env.MONGODB_URI;

  if (!uri) {
    throw new Error('MONGODB_URL is not configured');
  }

  return uri;
}

function getDatabaseName() {
  const name = process.env.NETWORK_MONGODB_DB;
  if (name !== 'kingstars_auth_staging' && name !== 'kingstars') {
    throw new Error('Set NETWORK_MONGODB_DB to a dedicated KingStars database');
  }
  return name;
}

export async function getNetworkDb(): Promise<Db> {
  const dbName = getDatabaseName();
  const uri = getMongoUri();

  if (!globalThis.__networkMongoClientPromise) {
    const client = new MongoClient(uri);
    globalThis.__networkMongoClientPromise = client.connect();
  }

  const client = await globalThis.__networkMongoClientPromise;

  return client.db(dbName);
}
