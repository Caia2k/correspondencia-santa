import { Firestore } from "@google-cloud/firestore";

let dbInstance: Firestore | null = null;

export function getFirestore(): Firestore {
    if (!dbInstance) {
        dbInstance = new Firestore({
            projectId: "gdp-event-wl3g5n",
            databaseId: "default",
        });
    }
    return dbInstance;
}