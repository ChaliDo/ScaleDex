import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  serverTimestamp,
  setDoc,
} from "firebase/firestore";

import { db } from "../firebase/firebase";


export const COLLECTION_ITEM_TYPES = {
  SET: "set",
  PACKAGE: "package",
  FIGURE: "figure",
};


/* =========================================================
   REALTIME COLLECTION
========================================================= */

export function subscribeToCollection(
  userId,
  onChange,
  onError
) {

  const uid = String(userId || "").trim();


  if (!uid) {
    onChange?.(
      createEmptyCollection()
    );

    return () => {};
  }


  const collectionRef = collection(
    db,
    "users",
    uid,
    "collection"
  );


  return onSnapshot(
    collectionRef,

    (snapshot)=>{

      const result =
        createEmptyCollection();


      snapshot.docs.forEach(
        (document)=>{

          const data =
            document.data();


          /*
            YENİ SİSTEM

            {
              itemType:"figure",
              itemId:"001-01"
            }

          */

          if(
            data.itemType &&
            data.itemId
          ){

            const type =
              normalizeType(
                data.itemType
              );

            const id =
              normalizeId(
                data.itemId
              );


            pushItem(
              result,
              type,
              id
            );

            return;
          }



          /*
            ESKİ SİSTEMLER

            figureId
            setId
            packageId

          */


          if(data.figureId){

            result.ownedFigureIds.push(
              normalizeId(
                data.figureId
              )
            );

          }


          if(data.setId){

            result.ownedSetIds.push(
              normalizeId(
                data.setId
              )
            );

          }


          if(data.setNumber){

            result.ownedSetIds.push(
              normalizeSet(
                data.setNumber
              )
            );

          }


          if(data.packageId){

            result.ownedPackageIds.push(
              normalizeId(
                data.packageId
              )
            );

          }


          /*
             Array format desteği
          */


          if(
            Array.isArray(
              data.figureIds
            )
          ){

            result.ownedFigureIds.push(
              ...data.figureIds.map(
                normalizeId
              )
            );

          }


          if(
            Array.isArray(
              data.setIds
            )
          ){

            result.ownedSetIds.push(
              ...data.setIds.map(
                normalizeSet
              )
            );

          }


        }
      );



      const cleaned = {

        ownedFigureIds:
          unique(
            result.ownedFigureIds
          ),

        ownedSetIds:
          unique(
            result.ownedSetIds
          ),

        ownedPackageIds:
          unique(
            result.ownedPackageIds
          ),

      };



      console.log(
        "COLLECTION RESULT",
        cleaned
      );


      onChange?.(
        cleaned
      );


    },


    (error)=>{

      console.error(
        error
      );

      onError?.(
        error
      );

    }

  );

}



/* =========================================================
   ADD
========================================================= */


export async function addCollectionItem({
  userId,
  itemType,
  itemId,
}){

  const uid =
    normalizeId(
      userId
    );


  const type =
    normalizeType(
      itemType
    );


  const id =
    normalizeId(
      itemId
    );


  if(
    !uid ||
    !type ||
    !id
  ){

    throw new Error(
      "INVALID_COLLECTION_ITEM"
    );

  }



  const ref =
    doc(
      db,
      "users",
      uid,
      "collection",
      `${type}__${id}`
    );



  await setDoc(
    ref,
    {

      itemType:type,

      itemId:id,

      createdAt:
        serverTimestamp(),

      updatedAt:
        serverTimestamp(),

    },

    {
      merge:true
    }

  );


  return id;

}




/* =========================================================
   REMOVE
========================================================= */


export async function removeCollectionItem({
  userId,
  itemType,
  itemId,
}){

  const uid =
    normalizeId(
      userId
    );


  const type =
    normalizeType(
      itemType
    );


  const id =
    normalizeId(
      itemId
    );


  const ref =
    doc(
      db,
      "users",
      uid,
      "collection",
      `${type}__${id}`
    );


  await deleteDoc(
    ref
  );


  return id;

}



/* =========================================================
   OWNERSHIP
========================================================= */


export async function setCollectionItemOwned({
 userId,
 itemType,
 itemId,
 owned
}){

 if(owned){

  return addCollectionItem({
    userId,
    itemType,
    itemId
  });

 }


 return removeCollectionItem({
   userId,
   itemType,
   itemId
 });


}




export async function setFigureOwned(
  userOrOptions,
  figureIdArg,
  ownedArg
){

  const options =
    typeof userOrOptions === "object" &&
    userOrOptions !== null
      ? userOrOptions
      : {
          userId: userOrOptions,
          figureId: figureIdArg,
          owned: ownedArg,
        };


  return setCollectionItemOwned({

    userId:
      options.userId,

    itemType:
      COLLECTION_ITEM_TYPES.FIGURE,

    itemId:
      options.figureId,

    owned:
      options.owned,

  });

}




export async function setSetOwned(
  userOrOptions,
  setIdArg,
  ownedArg
){

  const options =
    typeof userOrOptions === "object" &&
    userOrOptions !== null
      ? userOrOptions
      : {
          userId: userOrOptions,
          setId: setIdArg,
          owned: ownedArg,
        };


  const rawSetId =
    options.setId ??
    options.setNumber;


  return setCollectionItemOwned({

    userId:
      options.userId,

    itemType:
      COLLECTION_ITEM_TYPES.SET,

    itemId:
      normalizeSet(
        rawSetId
      ),

    owned:
      options.owned,

  });

}




export async function setPackageOwned(
  userOrOptions,
  packageIdArg,
  ownedArg
){

  const options =
    typeof userOrOptions === "object" &&
    userOrOptions !== null
      ? userOrOptions
      : {
          userId: userOrOptions,
          packageId: packageIdArg,
          owned: ownedArg,
        };


  return setCollectionItemOwned({

    userId:
      options.userId,

    itemType:
      COLLECTION_ITEM_TYPES.PACKAGE,

    itemId:
      options.packageId,

    owned:
      options.owned,

  });

}



/* =========================================================
   EMPTY
========================================================= */


export function createEmptyCollection(){

 return {

  ownedFigureIds:[],

  ownedSetIds:[],

  ownedPackageIds:[]

 };

}



/* =========================================================
   HELPERS
========================================================= */


function pushItem(
 result,
 type,
 id
){

 if(
  type === "figure"
 )
 {
  result.ownedFigureIds.push(id);
 }


 if(
  type === "set"
 )
 {
  result.ownedSetIds.push(
    normalizeSet(id)
  );
 }


 if(
  type === "package"
 )
 {
  result.ownedPackageIds.push(id);
 }

}



function normalizeType(
 value
){

 return String(
  value || ""
 )
 .trim()
 .toLowerCase();

}



function normalizeId(
 value
){

 return String(
  value || ""
 )
 .trim();

}



function normalizeSet(
 value
){

 const digits =
 String(
  value || ""
 )
 .replace(
  /\D/g,
  ""
 );


 if(!digits)
 return "";


 return digits.padStart(
  3,
  "0"
 );

}



function unique(
 values
){

 return [
  ...new Set(
    values.filter(Boolean)
  )
 ];

}