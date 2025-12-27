import { BigQuery } from '@google-cloud/bigquery';

// Initializes the BigQuery client using Application Default Credentials
// Ensure you have run 'gcloud auth application-default login' on your machine
const options: any = {
    projectId: process.env.GOOGLE_PROJECT_ID,
};

if (process.env.GOOGLE_CLIENT_EMAIL && process.env.GOOGLE_PRIVATE_KEY) {
    options.credentials = {
        client_email: process.env.GOOGLE_CLIENT_EMAIL,
        private_key: process.env.GOOGLE_PRIVATE_KEY.replace(/\\n/g, '\n'), // Fix newlines for Vercel
    };
}

export const bigquery = new BigQuery(options);

// Dataset Reference
export const DATASET_ID = 'bigquery-public-data.thelook_ecommerce';
