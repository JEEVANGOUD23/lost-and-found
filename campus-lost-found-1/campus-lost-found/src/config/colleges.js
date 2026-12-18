// src/config/colleges.js
//
// This is what makes the app "work for each college separately".
// Every user's college is derived from their verified college email domain,
// and every Firestore query is filtered by collegeId. New colleges = add one entry here.

export const COLLEGES = [
  {
    id: "xyz_college",
    name: "XYZ College of Engineering",
    emailDomain: "xyzcollege.edu",
    locations: ["Library", "Canteen", "Main Auditorium", "Hostel Block A", "Hostel Block B", "Sports Ground", "Parking Lot", "Computer Lab", "Admin Block"],
  },
  {
    id: "abc_university",
    name: "ABC University",
    emailDomain: "abcuniversity.edu",
    locations: ["Library", "Cafeteria", "Gym", "Lecture Hall 1", "Lecture Hall 2", "Hostel", "Parking"],
  },
  // Add more colleges here as you onboard them
];

export function getCollegeByEmail(email) {
  const domain = email.split("@")[1]?.toLowerCase();
  return COLLEGES.find((c) => c.emailDomain.toLowerCase() === domain) || null;
}

export function getCollegeById(id) {
  return COLLEGES.find((c) => c.id === id) || null;
}
