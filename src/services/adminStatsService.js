import {
  collection,
  getCountFromServer,
} from "firebase/firestore";

import {
  db,
} from "../firebase/firestore";


export async function getAdminAppStats() {
  const usersSnapshot =
    await getCountFromServer(
      collection(
        db,
        "users"
      )
    );


  return {
    totalUsers:
      usersSnapshot
        .data()
        .count,
  };
}