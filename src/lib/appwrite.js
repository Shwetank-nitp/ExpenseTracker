import { Client, Databases, ID } from 'appwrite';

const endpoint = import.meta.env.VITE_APPWRITE_ENDPOINT;
const projectId = import.meta.env.VITE_APPWRITE_PROJECT_ID;
const databaseId = import.meta.env.VITE_APPWRITE_DATABASE_ID;
const collectionId = import.meta.env.VITE_APPWRITE_COLLECTION_ID;

// Helper to check if credentials are set
export const isAppwriteConfigured = !!(
  endpoint &&
  projectId &&
  projectId !== 'your_project_id' &&
  databaseId &&
  databaseId !== 'your_database_id' &&
  collectionId &&
  collectionId !== 'your_collection_id'
);

let client = null;
let databases = null;

if (isAppwriteConfigured) {
  client = new Client()
    .setEndpoint(endpoint)
    .setProject(projectId);
  databases = new Databases(client);
}

export const appwriteService = {
  async getExpenses() {
    if (!isAppwriteConfigured) return [];
    try {
      const response = await databases.listDocuments(databaseId, collectionId);
      return response.documents.map(doc => ({
        id: doc.$id,
        title: doc.title,
        amount: doc.amount,
        date: doc.date,
        category: doc.category,
        description: doc.description || ''
      }));
    } catch (error) {
      console.error('Appwrite: Failed to fetch documents:', error);
      throw error;
    }
  },

  async createExpense(expense) {
    if (!isAppwriteConfigured) return null;
    try {
      const payload = {
        title: expense.title,
        amount: expense.amount,
        date: expense.date,
        category: expense.category,
        description: expense.description || ''
      };
      const response = await databases.createDocument(
        databaseId,
        collectionId,
        ID.unique(),
        payload
      );
      return {
        id: response.$id,
        ...payload
      };
    } catch (error) {
      console.error('Appwrite: Failed to create document:', error);
      throw error;
    }
  },

  async updateExpense(id, expense) {
    if (!isAppwriteConfigured) return null;
    try {
      const payload = {
        title: expense.title,
        amount: expense.amount,
        date: expense.date,
        category: expense.category,
        description: expense.description || ''
      };
      const response = await databases.updateDocument(
        databaseId,
        collectionId,
        id,
        payload
      );
      return {
        id: response.$id,
        ...payload
      };
    } catch (error) {
      console.error('Appwrite: Failed to update document:', error);
      throw error;
    }
  },

  async deleteExpense(id) {
    if (!isAppwriteConfigured) return false;
    try {
      await databases.deleteDocument(databaseId, collectionId, id);
      return true;
    } catch (error) {
      console.error('Appwrite: Failed to delete document:', error);
      throw error;
    }
  }
};
export default appwriteService;
