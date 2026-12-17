import firebase from "firebase/app";
import "firebase/auth";
import "firebase/database";
import 'firebase/storage';
import 'firebase/firestore'

// check carefully before releasing to production
export const firebaseConfig = {
  // prod config  
  googleMapKey:"",
  apiKey: "",
  authDomain: "",
  databaseURL: "",
  projectId: "",
  storageBucket: "",
  messagingSenderId: "",
  appId: "",
  measurementId: "",
  serverKey: ""
  
};

firebase.initializeApp(firebaseConfig);
export const auth = firebase.auth;
export const db = firebase.database();
export const dbonly = firebase.database;
export const storageRef = firebase.storage();
export const store = firebase.firestore()
