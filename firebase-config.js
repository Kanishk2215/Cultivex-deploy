// Firebase Configuration
// Replace these values with your actual Firebase project configuration
const firebaseConfig = {
  apiKey: "AIzaSyCtQK3iRaturYw1N1h9KajijssU-4g3GHk",
  authDomain: "cultivex-7d95f.firebaseapp.com",
  projectId: "cultivex-7d95f",
  storageBucket: "cultivex-7d95f.firebasestorage.app",
  messagingSenderId: "872744863558",
  appId: "1:872744863558:web:16df610acbf42900c60747",
  measurementId: "G-B6E31EJXTK"
};

// Initialize Firebase
if (!firebase.apps.length) {
    firebase.initializeApp(firebaseConfig);
}

const auth = firebase.auth();
const db = firebase.firestore();
const storage = firebase.storage ? firebase.storage() : null;
