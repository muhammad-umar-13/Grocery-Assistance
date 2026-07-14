import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

const app = initializeApp({
  credential: applicationDefault(),
  projectId: "fluid-scion-w67s8"
});

const db = getFirestore(app, "ai-studio-groceryassistant-461de3df-0c1a-4eb4-89f5-299acae648e0");

async function check() {
  const familiesSnapshot = await db.collection('families').get();
  console.log(`Total families: ${familiesSnapshot.size}`);
  familiesSnapshot.forEach(doc => {
    console.log(doc.id, '=>', doc.data());
  });
}

check().catch(console.error);
