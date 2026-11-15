/*
 Requêtes pour générer les exports pour ENEDIS DR Alpes

 A exporter en GeoJSON avec la commande suivante via ogr2ogr

 ogr2ogr -f GeoJSON lignes.geojson PG:"service=XXX" exports.enedis_lines -t_srs EPSG:4326
 ogr2ogr -f GeoJSON supports.geojson PG:"service=XXX" exports.enedis_points -t_srs EPSG:4326

 */
 
CREATE SCHEMA IF NOT EXISTS exports;
DROP VIEW IF EXISTS exports.enedis_lines;
CREATE VIEW exports.enedis_lines AS
(
WITH notes
         AS (SELECT *
             FROM (VALUES ('RISK_L', 1), ('RISK_M', 2), ('RISK_H', 3)) AS t(code, note))
SELECT ci.id
     , ci.uuid
     , 'Ligne'
     , cl.geom
     , diag.date                                               AS diagnostique_date
     , diag.risk                                               AS diagnostique_risque_avifaune
     , diag.technical_proposal                                 AS diagnostique_proposition_technique
     , diag.burial_advice                                      AS diagnostique_enterrer
     , diag.visibility_advice                                  AS diagnostique_rendre_visible
     , diag.remark                                             AS diagnostic_commentaire
     , op.date                                                 AS neutralisation_date
     , op.neutralization_level                                 AS neutralisation_niveau
     , CASE
           WHEN ARRAY_LENGTH(op.eqpts, 1) > 1 THEN 'Inconnu'
           ELSE op.eqpts[1] END                                AS neutralisation_equipement
     , 'https://cables.lpo-aura.org/infrastructures/' || ci.id AS url
FROM cables_app.cables_infrastructure ci
         JOIN cables_app.cables_line cl
              ON ci.id = cl.infrastructure_ptr_id
         LEFT JOIN LATERAL (
    SELECT d.date
         , d.technical_proposal
         , d.attraction_advice
         , d.burial_advice
         , d.visibility_advice
         , d.remark

         , CASE
               WHEN (
                        moving_risk_note.note
                            + landscape_integr_note.note
                            + integr_risk_note.note
                        ) < 4 THEN 'Faible'
               WHEN (
                        moving_risk_note.note
                            + landscape_integr_note.note
                            + integr_risk_note.note
                        ) < 7 THEN 'Modéré'
               ELSE 'Elevé'
        END AS risk
    FROM cables_app.cables_diagnosis d
             JOIN cables_app.sinp_nomenclatures_nomenclature moving_risk
                  ON d.sgmt_moving_risk_id = moving_risk.id
             JOIN notes moving_risk_note ON moving_risk_note.code = moving_risk.code
             JOIN cables_app.sinp_nomenclatures_nomenclature landscape_integr
                  ON d.sgmt_landscape_integr_risk_id = landscape_integr.id
             JOIN notes landscape_integr_note ON landscape_integr_note.code = landscape_integr.code
             JOIN cables_app.sinp_nomenclatures_nomenclature integr_risk
                  ON d.sgmt_topo_integr_risk_id = integr_risk.id
             JOIN notes integr_risk_note ON integr_risk.code = integr_risk.code
    WHERE d.infrastructure_id = ci.id
    ORDER BY d.date DESC NULLS LAST
    LIMIT 1
    ) diag ON TRUE
         LEFT JOIN LATERAL (
    SELECT op.date
         , op.remark
         , op.neutralization_level
         , ARRAY_AGG(DISTINCT COALESCE(eqpts_enedis.code, 'Inconnu')) eqpts
    FROM cables_app.cables_operation op
             LEFT JOIN cables_app.cables_operation_equipments
                       ON op.id = cables_operation_equipments.operation_id
             LEFT JOIN cables_app.cables_equipment
                       ON cables_operation_equipments.equipment_id = cables_equipment.id
             LEFT JOIN cables_app.sinp_nomenclatures_nomenclature nom_eqpnt
                       ON cables_equipment.type_id = nom_eqpnt.id
             LEFT JOIN (SELECT parents.from_nomenclature_id
                             , enedis.code
                        FROM cables_app.sinp_nomenclatures_nomenclature_parents parents
                                 JOIN cables_app.sinp_nomenclatures_nomenclature enedis
                                      ON enedis.id = parents.to_nomenclature_id
                                 JOIN cables_app.sinp_nomenclatures_type t
                                      ON t.id = enedis.type_id
                                          AND t.code = 'EQMT_ENEDIS') AS eqpts_enedis
                       ON eqpts_enedis.from_nomenclature_id = nom_eqpnt.id
    WHERE op.infrastructure_id = ci.id
    GROUP BY op.id, op.neutralization_level, op.remark, op.date
    ORDER BY op.date DESC NULLS LAST
    LIMIT 1
    ) op ON TRUE);


CREATE VIEW exports.enedis_points AS
(
WITH notes
         AS (SELECT *
             FROM (VALUES ('RISK_L', 1), ('RISK_M', 2), ('RISK_H', 3)) AS t(code, note))
SELECT ci.id
     , ci.uuid
     , 'Support'
     , pt.geom
     , diag.date                                               AS diagnostique_date
     , diag.technical_proposal                                 AS diagnostique_proposition_technique
     , diag.attraction_advice                                  AS diagnostique_rendre_attractif
     , diag.isolation_advice                                   AS diagnostique_isoler
     , diag.dissuasion_advice                                  AS diagnostique_rendre_dissuasif
     , diag.change_advice                                      AS diagnostique_changer_armement
     , diag.remark                                             AS diagnostic_commentaire
     , diag.risk                                               AS diagnostique_risque_avifaune
     , op.date                                                 AS neutralisation_date
     , op.neutralization_level                                 AS neutralisation_niveau
     , CASE
           WHEN ARRAY_LENGTH(op.eqpts
                    , 1)
               > 1 THEN 'Inconnu'
           ELSE op.eqpts[1] END                                AS neutralisation_equipement
     , 'https://cables.lpo-aura.org/infrastructures/' || ci.id AS url
FROM cables_app.cables_infrastructure ci
         JOIN cables_app.cables_point pt
              ON ci.id = pt.infrastructure_ptr_id
         LEFT JOIN LATERAL (
    SELECT d.date
         , d.technical_proposal
         , d.attraction_advice
         , d.isolation_advice
         , d.dissuasion_advice
         , d.change_advice
         , d.remark
         , CASE
               WHEN (
                        dangerousness_risk_note.note
                            + attractivity_risk_note.note
                        ) < 3 THEN 'Faible'
               WHEN (
                        dangerousness_risk_note.note
                            + attractivity_risk_note.note
                        ) < 5 THEN 'Modéré'
               ELSE 'Elevé'
        END AS risk
    FROM cables_app.cables_diagnosis d
             JOIN cables_app.sinp_nomenclatures_nomenclature dangerousness_risk
                  ON d.pole_dangerousness_id = dangerousness_risk.id
             JOIN notes dangerousness_risk_note ON dangerousness_risk_note.code = dangerousness_risk.code
             JOIN cables_app.sinp_nomenclatures_nomenclature attractivity_risk
                  ON d.pole_attractivity_id = attractivity_risk.id
             JOIN notes attractivity_risk_note ON attractivity_risk_note.code = attractivity_risk.code
    WHERE d.infrastructure_id = ci.id
    ORDER BY d.date DESC NULLS LAST
    LIMIT 1
    ) diag ON TRUE
         LEFT JOIN LATERAL (
    SELECT op.date
         , op.remark
         , op.neutralization_level
         , ARRAY_AGG(DISTINCT COALESCE(eqpts_enedis.code, 'Inconnu')) eqpts
    FROM cables_app.cables_operation op
             LEFT JOIN cables_app.cables_operation_equipments
                       ON op.id = cables_operation_equipments.operation_id
             LEFT JOIN cables_app.cables_equipment
                       ON cables_operation_equipments.equipment_id = cables_equipment.id
             LEFT JOIN cables_app.sinp_nomenclatures_nomenclature nom_eqpnt
                       ON cables_equipment.type_id = nom_eqpnt.id
             LEFT JOIN (SELECT parents.from_nomenclature_id
                             , enedis.code
                        FROM cables_app.sinp_nomenclatures_nomenclature_parents parents
                                 JOIN cables_app.sinp_nomenclatures_nomenclature enedis
                                      ON enedis.id = parents.to_nomenclature_id
                                 JOIN cables_app.sinp_nomenclatures_type t
                                      ON t.id = enedis.type_id
                                          AND t.code = 'EQMT_ENEDIS') AS eqpts_enedis
                       ON eqpts_enedis.from_nomenclature_id = nom_eqpnt.id
    WHERE op.infrastructure_id = ci.id
    GROUP BY op.id, op.neutralization_level, op.remark, op.date
    ORDER BY op.date DESC NULLS LAST
    LIMIT 1
    ) op ON TRUE);


CREATE VIEW exports.enedis_equipements_matching_values as
SELECT
     --*
    nom_eqpnt.code        AS code_avicable
     , nom_eqpnt.label    AS label_avicable
     , eqpts_enedis.code     code_enedis
     , eqpts_enedis.label AS label_enedis
FROM cables_app.sinp_nomenclatures_nomenclature nom_eqpnt
         JOIN cables_app.sinp_nomenclatures_type
              ON nom_eqpnt.type_id = sinp_nomenclatures_type.id AND sinp_nomenclatures_type.code = 'EQMT_TYPE'
         LEFT JOIN (SELECT parents.from_nomenclature_id
                         , enedis.code
                         , enedis.label
                    FROM cables_app.sinp_nomenclatures_nomenclature_parents parents
                             JOIN cables_app.sinp_nomenclatures_nomenclature enedis
                                  ON enedis.id = parents.to_nomenclature_id
                             JOIN cables_app.sinp_nomenclatures_type t
                                  ON t.id = enedis.type_id
                                      AND t.code = 'EQMT_ENEDIS') AS eqpts_enedis
                   ON eqpts_enedis.from_nomenclature_id = nom_eqpnt.id;
