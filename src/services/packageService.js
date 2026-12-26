import { uploadCatalogImage } from "./catalogImageService";
import {
  collection,
  doc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  writeBatch,
} from "firebase/firestore";

import {
  db,
} from "../firebase/firestore";


export const PACKAGE_TYPES = {
  FIXED: "fixed",
  VARIANT: "variant",
};



export const PACKAGE_ERROR_CODES = {

  SET_NUMBER_REQUIRED:
    "SET_NUMBER_REQUIRED",

  PACKAGE_NUMBER_REQUIRED:
    "PACKAGE_NUMBER_REQUIRED",

  ENGLISH_NAME_REQUIRED:
    "ENGLISH_NAME_REQUIRED",

  JAPANESE_NAME_REQUIRED:
    "JAPANESE_NAME_REQUIRED",

  INVALID_PACKAGE_TYPE:
    "INVALID_PACKAGE_TYPE",

  FIGURE_IDS_REQUIRED:
    "FIGURE_IDS_REQUIRED",

  VARIANTS_REQUIRED:
    "VARIANTS_REQUIRED",

};



/* =========================================================
   SAVE PACKAGE
========================================================= */


export async function savePackage({

  setNumber,

  packageNumber,

  englishName,

  japaneseName,

  packageType,

  figureIds = [],

  variants = [],
  imageFile = null,
  imagePath = "",

}) {


  const normalizedSetNumber =
    normalizeSetNumber(
      setNumber
    );


  const normalizedPackageNumber =
    normalizePackageNumber(
      packageNumber
    );


  const normalizedType =
    normalizePackageType(
      packageType
    );


  const data = {

    packageNumber:
      normalizedPackageNumber,


    englishName:
      String(
        englishName || ""
      ).trim(),


    japaneseName:
      String(
        japaneseName || ""
      ).trim(),


    packageType:
      normalizedType,


    figureIds:
      normalizedType === PACKAGE_TYPES.FIXED
      ?
      normalizeFigureIds(
        figureIds
      )
      :
      [],


    variants:
      normalizedType === PACKAGE_TYPES.VARIANT
      ?
      normalizeVariants(
        variants
      )
      :
      [],


    updatedAt:
      serverTimestamp(),

  };



  validatePackage({

    setNumber:
      normalizedSetNumber,

    packageNumber:
      normalizedPackageNumber,

    englishName:
      data.englishName,

    japaneseName:
      data.japaneseName,

    packageType:
      normalizedType,

    figureIds:
      data.figureIds,

    variants:
      data.variants,

  });



  if (normalizedType === PACKAGE_TYPES.FIXED) {
    if (imageFile) data.imagePath = await uploadCatalogImage("packages", imageFile);
    else if (imagePath) data.imagePath = imagePath;
  } else {
    for (let index = 0; index < data.variants.length; index++) {
      if (variants[index]?.imageFile) {
        data.variants[index].imagePath = await uploadCatalogImage("packages", variants[index].imageFile);
      }
    }
  }

  const ref =
    doc(
      db,
      "sets",
      normalizedSetNumber,
      "packages",
      normalizedPackageNumber
    );



  await setDoc(
    ref,
    data,
    {
      merge:true,
    }
  );


  return normalizedPackageNumber;

}





/* =========================================================
   GET PACKAGES BY SET
========================================================= */


export async function getPackagesBySet(
  setNumber
){


  const normalizedSetNumber =
    normalizeSetNumber(
      setNumber
    );



  if(!normalizedSetNumber){

    return [];

  }



  const ref =
    collection(
      db,
      "sets",
      normalizedSetNumber,
      "packages"
    );



  const q =
    query(
      ref,
      orderBy(
        "packageNumber",
        "asc"
      )
    );



  const snapshot =
    await getDocs(q);



  return snapshot.docs.map(
    document => {


      const data =
        document.data();



      return {


        id:
          document.id,


        ...data,


        packageNumber:
          data.packageNumber ||
          document.id,


        figureIds:
          Array.isArray(
            data.figureIds
          )
          ?
          data.figureIds
          :
          [],



        variants:
          Array.isArray(
            data.variants
          )
          ?
          data.variants.map(
            normalizeVariant
          )
          :
          [],



      };


    }
  );


}





/* =========================================================
   FIGURE ID REPLACEMENT
========================================================= */


export async function replaceFigureIdInPackages({

  setNumber,

  oldFigureId,

  newFigureId,

}){


  const packages =
    await getPackagesBySet(
      setNumber
    );


  if(!packages.length){

    return 0;

  }



  const batch =
    writeBatch(
      db
    );


  let count = 0;



  packages.forEach(
    pkg => {


      let changed = false;


      let nextFigureIds =
        pkg.figureIds || [];



      let nextVariants =
        pkg.variants || [];



      const figureResult =
        replaceIds(
          nextFigureIds,
          oldFigureId,
          newFigureId
        );



      if(
        figureResult.changed
      ){

        changed = true;

        nextFigureIds =
          figureResult.values;

      }




      const variantResult =
        replaceVariants(
          nextVariants,
          oldFigureId,
          newFigureId
        );



      if(
        variantResult.changed
      ){

        changed = true;

        nextVariants =
          variantResult.values;

      }



      if(changed){

        batch.update(
          doc(
            db,
            "sets",
            normalizeSetNumber(setNumber),
            "packages",
            pkg.id
          ),
          {

            figureIds:
              nextFigureIds,


            variants:
              nextVariants,


            updatedAt:
              serverTimestamp(),

          }
        );


        count++;

      }


    }
  );



  if(count){

    await batch.commit();

  }


  return count;

}






/* =========================================================
   HELPERS
========================================================= */


function normalizeSetNumber(value){

  const number =
    String(value || "")
    .replace(
      /\D/g,
      ""
    );


  return number
    ?
    number.padStart(
      3,
      "0"
    )
    :
    "";

}




function normalizePackageNumber(value){

  const number =
    String(value || "")
    .replace(
      /\D/g,
      ""
    );


  return number
    ?
    number.padStart(
      2,
      "0"
    )
    :
    "";

}




function normalizePackageType(value){

  const type =
    String(
      value ||
      PACKAGE_TYPES.FIXED
    )
    .trim()
    .toLowerCase();



  if(
    !Object.values(
      PACKAGE_TYPES
    )
    .includes(type)
  ){

    throw new Error(
      PACKAGE_ERROR_CODES.INVALID_PACKAGE_TYPE
    );

  }


  return type;

}





function normalizeFigureIds(values){

  if(
    !Array.isArray(values)
  ){

    return [];

  }


  return [
    ...new Set(
      values
      .map(
        String
      )
      .map(
        value =>
          value.trim()
      )
      .filter(Boolean)
    )
  ];

}





function normalizeVariants(values){

  if(
    !Array.isArray(values)
  ){

    return [];

  }


  return values.map(
    normalizeVariant
  );

}





function normalizeVariant(
  variant,
  index
){

  return {
    ...(typeof variant?.imagePath === "string" && variant.imagePath ? { imagePath: variant.imagePath } : {}),

    id:
      String(
        variant?.id ||
        String.fromCharCode(
          65 + index
        )
      )
      .trim()
      .toUpperCase(),


    englishName:
      String(
        variant?.englishName ||
        ""
      )
      .trim(),


    japaneseName:
      String(
        variant?.japaneseName ||
        ""
      )
      .trim(),


    figureIds:
      normalizeFigureIds(
        variant?.figureIds
      ),

  };

}





function replaceIds(
  values,
  oldId,
  newId
){

  let changed = false;


  const result =
    values.map(
      id => {

        if(
          id === oldId
        ){

          changed = true;

          return newId;

        }


        return id;

      }
    );



  return {

    values: result,

    changed,

  };

}





function replaceVariants(
  variants,
  oldId,
  newId
){

  let changed=false;



  const values =
    variants.map(
      variant => {


        const result =
          replaceIds(
            variant.figureIds,
            oldId,
            newId
          );



        if(
          result.changed
        ){

          changed=true;

        }



        return {

          ...variant,

          figureIds:
            result.values,

        };


      }
    );



  return {

    values,

    changed,

  };

}





function validatePackage(data){


  if(!data.setNumber){

    throw new Error(
      PACKAGE_ERROR_CODES.SET_NUMBER_REQUIRED
    );

  }


  if(!data.packageNumber){

    throw new Error(
      PACKAGE_ERROR_CODES.PACKAGE_NUMBER_REQUIRED
    );

  }


  if(!data.englishName){

    throw new Error(
      PACKAGE_ERROR_CODES.ENGLISH_NAME_REQUIRED
    );

  }


  if(!data.japaneseName){

    throw new Error(
      PACKAGE_ERROR_CODES.JAPANESE_NAME_REQUIRED
    );

  }


}export async function getOwnedPackageFigureIds(
  ownedPackageIds
) {
  if (
    !Array.isArray(ownedPackageIds) ||
    ownedPackageIds.length === 0
  ) {
    return [];
  }

  const figureIds = [];

  for (
    const packageId
    of ownedPackageIds
  ) {

    const parts =
      String(packageId)
        .split("-");

    if (parts.length < 2) {
      continue;
    }

    const setNumber =
      parts[0];

    const packageNumber =
      parts[1];

    const packages =
      await getPackagesBySet(
        setNumber
      );


    const foundPackage =
      packages.find(
        (item) =>
          normalizePackageNumber(
            item.packageNumber ||
            item.id
          ) ===
          normalizePackageNumber(
            packageNumber
          )
      );


    if (!foundPackage) {
      continue;
    }


    if (
      Array.isArray(
        foundPackage.figureIds
      )
    ) {
      figureIds.push(
        ...foundPackage.figureIds
      );
    }


    if (
      Array.isArray(
        foundPackage.variants
      )
    ) {

      foundPackage.variants.forEach(
        (variant) => {

          if (
            Array.isArray(
              variant.figureIds
            )
          ) {
            figureIds.push(
              ...variant.figureIds
            );
          }

        }
      );

    }

  }


  return [
    ...new Set(
      figureIds
    )
  ];
}export async function getFiguresFromPackages({
  ownedPackageIds = [],
}) {
  if (
    !Array.isArray(ownedPackageIds) ||
    ownedPackageIds.length === 0
  ) {
    return [];
  }

  const figureIds = [];

  for (
    const packageId
    of ownedPackageIds
  ) {
    const parts =
      String(packageId)
        .split("-");

    if (
      parts.length < 2
    ) {
      continue;
    }

    const setNumber =
      parts[0];

    const packageNumber =
      parts[1];

    const packages =
      await getPackagesBySet(
        setNumber
      );

    const targetPackage =
      packages.find(
        (pkg) =>
          normalizePackageNumber(
            pkg.packageNumber ||
            pkg.id
          ) ===
          normalizePackageNumber(
            packageNumber
          )
      );

    if (!targetPackage) {
      continue;
    }


    if (
      Array.isArray(
        targetPackage.figureIds
      )
    ) {
      figureIds.push(
        ...targetPackage.figureIds
      );
    }


    if (
      Array.isArray(
        targetPackage.variants
      )
    ) {
      targetPackage.variants.forEach(
        (variant) => {

          if (
            Array.isArray(
              variant.figureIds
            )
          ) {
            figureIds.push(
              ...variant.figureIds
            );
          }

        }
      );
    }
  }


  return [
    ...new Set(
      figureIds
    ),
  ];
}
