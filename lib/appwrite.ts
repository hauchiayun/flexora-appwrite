import { Client, Account } from 'appwrite';
import 'dotenv/config';

export const client = new Client();

client
    .setEndpoint(process.env.NEXT_PUBLIC_APPWRITE_PUBLIC_ENDPOINT as string) // Replace with your Appwrite endpoint
    .setProject(process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID as string); // Replace with your project ID
//     .setDevKey(process.env.APPWRITE_DEV as string); // Replace with your API key if needed

export const account = new Account(client);
export { ID } from 'appwrite';
