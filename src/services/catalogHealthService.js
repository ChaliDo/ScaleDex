import {
  getFigures,
} from "./figureService";

import {
  getPackagesBySet,
} from "./packageService";

import {
  getSets,
} from "./setService";



export async function runCatalogHealthCheck() {

  const [
    sets,
    figures,
  ] =
  await Promise.all([
    getSets(),
    getFigures(),
  ]);



  const issues = [];



  /*
   =========================================================
   FIGURE CHECKS
   =========================================================
  */


  const figureIds =
    new Set(
      figures.map(
        figure =>
          String(
            figure.id
          )
      )
    );



  const duplicateFigureIds =
    findDuplicates(
      figures.map(
        figure =>
          figure.id
      )
    );



  duplicateFigureIds.forEach(
    id => {

      issues.push({

        type:
          "figure",

        id,

        problem:
          "Duplicate figure id"

      });

    }
  );



  figures.forEach(
    figure => {


      if(
        !figure.setNumber
      ){

        issues.push({

          type:
            "figure",

          id:
            figure.id,

          problem:
            "Missing set number"

        });

      }



      if(
        !figure.imagePath &&
        !figure.imageFileName
      ){

        issues.push({

          type:
            "figure",

          id:
            figure.id,

          problem:
            "Missing image"

        });

      }



      if(
        !figure.regionId &&
        !figure.originRegion
      ){

        issues.push({

          type:
            "figure",

          id:
            figure.id,

          problem:
            "Missing region"

        });

      }


    }
  );






  /*
   =========================================================
   SET CHECKS
   =========================================================
  */


  const setNumbers =
    new Set(
      sets.map(
        set =>
          String(
            set.setNumber ||
            set.id
          )
      )
    );



  sets.forEach(
    set => {


      if(
        !set.regionId
      ){

        issues.push({

          type:
            "set",

          id:
            set.id,

          problem:
            "Missing region"

        });

      }


    }
  );







  /*
   =========================================================
   PACKAGE CHECKS
   =========================================================
  */


  for(
    const set of sets
  ){

    const packages =
      await getPackagesBySet(
        set.setNumber ||
        set.id
      );


    packages.forEach(
      pkg => {


        const packageId =
          pkg.packageNumber ||
          pkg.id;



        const packageFigures =
          [
            ...(pkg.figureIds || []),

            ...(pkg.variants || [])
            .flatMap(
              variant =>
                variant.figureIds || []
            )

          ];



        if(
          packageFigures.length === 0
        ){

          issues.push({

            type:
              "package",

            id:
              `${set.setNumber}-${packageId}`,

            problem:
              "Package has no figures"

          });

        }



        packageFigures.forEach(
          figureId => {


            if(
              !figureIds.has(
                String(
                  figureId
                )
              )
            ){

              issues.push({

                type:
                  "package",

                id:
                  `${set.setNumber}-${packageId}`,

                problem:
                  `Missing figure reference: ${figureId}`

              });

            }


          }
        );


      }
    );


  }






  return {

    summary: {

      totalIssues:
        issues.length,

      figureIssues:
        issues.filter(
          issue =>
            issue.type === "figure"
        )
        .length,

      setIssues:
        issues.filter(
          issue =>
            issue.type === "set"
        )
        .length,

      packageIssues:
        issues.filter(
          issue =>
            issue.type === "package"
        )
        .length,

    },


    issues,

  };

}







function findDuplicates(
  values
){

  const seen =
    new Set();


  const duplicates =
    new Set();



  values.forEach(
    value => {

      if(
        seen.has(
          value
        )
      ){

        duplicates.add(
          value
        );

      }


      seen.add(
        value
      );


    }
  );


  return [
    ...duplicates
  ];

}