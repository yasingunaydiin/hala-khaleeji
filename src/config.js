/* Firebase settings for accounts, progress sync and analytics.
   Copy these from Firebase console > Project settings > Your apps > Web app.
   They are meant to be public; firestore.rules is what protects the data.
   Leave apiKey empty to run Hala without accounts (progress stays in the browser). */
export default {
  firebase: {
    apiKey: 'AIzaSyAvGP-5-_78ZRZSjKyur2gPSRtvfOsU61o',
    authDomain: 'hala-khaleeji.firebaseapp.com',
    projectId: 'hala-khaleeji',
    appId: '1:667470494345:web:c8b67013d8f37bf108a458',
    measurementId: 'G-7WZEBRS8MK',
  },
};
