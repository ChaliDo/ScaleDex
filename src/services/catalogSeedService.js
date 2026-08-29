import {
  doc,
  getDoc,
  serverTimestamp,
  writeBatch,
} from "firebase/firestore";

import {
  db,
} from "../firebase/firestore";

const regions = [
  {
    id: "kanto",
    name: "Kanto",
    order: 1,
    icon: "⚡",
  },
  {
    id: "johto",
    name: "Johto",
    order: 2,
    icon: "🌿",
  },
  {
    id: "hoenn",
    name: "Hoenn",
    order: 3,
    icon: "🌊",
  },
  {
    id: "sinnoh",
    name: "Sinnoh",
    order: 4,
    icon: "❄️",
  },
  {
    id: "unova",
    name: "Unova",
    order: 5,
    icon: "🏙️",
  },
  {
    id: "kalos",
    name: "Kalos",
    order: 6,
    icon: "✨",
  },
  {
    id: "alola",
    name: "Alola",
    order: 7,
    icon: "🌴",
  },
  {
    id: "galar",
    name: "Galar",
    order: 8,
    icon: "🏟️",
  },
  {
    id: "hisui",
    name: "Hisui",
    order: 9,
    icon: "⛰️",
  },
  {
    id: "paldea",
    name: "Paldea",
    order: 10,
    icon: "☀️",
  },
];

export async function seedRegions() {
  const batch =
    writeBatch(db);

  for (const region of regions) {
    const regionReference =
      doc(
        db,
        "regions",
        region.id
      );

    const regionSnapshot =
      await getDoc(
        regionReference
      );

    if (
      regionSnapshot.exists()
    ) {
      batch.set(
        regionReference,
        {
          id:
            region.id,

          name:
            region.name,

          order:
            region.order,

          icon:
            region.icon,

          updatedAt:
            serverTimestamp(),
        },
        {
          merge: true,
        }
      );
    } else {
      batch.set(
        regionReference,
        {
          id:
            region.id,

          name:
            region.name,

          order:
            region.order,

          icon:
            region.icon,

          setCount: 0,

          figureCount: 0,

          createdAt:
            serverTimestamp(),

          updatedAt:
            serverTimestamp(),
        }
      );
    }
  }

  await batch.commit();

  return regions.length;
}