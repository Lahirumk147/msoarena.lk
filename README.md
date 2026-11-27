# MSO Study Arena — Vercel + Firebase Setup Guide

## පියවර 1: Firebase Database සෑදීම (යාළුවන් 4 දෙනාගේ ලකුණු Sync වීමට)
1. https://console.firebase.google.com/ වෙත ගොස් **Create a project** ක්ලික් කරන්න.
2. වම් පස මෙනුවෙන් **Build -> Firestore Database** තෝරා **Create database** ක්ලික් කරන්න.
3. **Start in test mode** තෝරා Enable කරන්න.
4. **Project Settings (⚙️)** -> **Your apps** යටතේ Web (`</>`) icon එක ක්ලික් කර ඇප් එක register කරන්න.
5. ලැබෙන `firebaseConfig` අගයන් මෙම ෆෝල්ඩරයේ ඇති `src/firebase.js` ගොනුවට පිටපත් (Paste) කරන්න.

## පියවර 2: Vercel හි නොමිලේ Host කිරීම
1. මෙම සම්පූර්ණ ෆෝල්ඩරය **GitHub** හි නව Repository එකකට Upload කරන්න.
2. https://vercel.com/ වෙත GitHub ගිණුමෙන් Log වී **Add New -> Project** ක්ලික් කරන්න.
3. ඔබේ Repository එක තෝරා **Deploy** බොත්තම ඔබන්න.
4. තත්පර 30කින් ඔබට සැබෑ වෙබ් අඩවි ලින්ක් එක (`https://mso-study-arena.vercel.app`) ලැබෙනු ඇත!
