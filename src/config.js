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
  /* the Firebase user id of the site's owner: only they see the Admin box on the profile
     (totals from everyone's progress, and "Soon" votes). firestore.rules has the same id. */
  admin: 'IsOW7gxWOzbLwftw9asEIxqu5h22',
};
