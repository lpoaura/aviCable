import type { NomenclatureItem } from './nomenclature'

/**
 * Organism tel que renvoyé par sinp_organisms.OrganismSerializer.
 * Les champs nomenclature (action_scope, status, type) sont des PK,
 * geographic_area est une liste de PK.
 */
export interface Organism {
    id: number;
    uuid: string;
    label: string;
    short_label: string;
    action_scope: number;
    geographic_area: number[];
    geographic_area_details: string;
    status: number;
    type: number;
    address: string;
    postal_code: string;
    municipality: string;
    email: string;
    phone_number: string;
    url: string;
}

/**
 * OrganismMember tel que renvoyé par users.serializers.OrganismMemberSetSerializer
 * (fields = "__all__" sur le modèle, avec organism et member_level sérialisés).
 * `member` reste une PK.
 */
export interface OrganismMember {
    id: number;
    member: number;
    organism: Organism;
    member_level: NomenclatureItem[];
    timestamp_create: string;
    timestamp_update: string;
}
