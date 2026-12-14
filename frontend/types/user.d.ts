import type { NomenclatureItem } from './nomenclature'
import type { OrganismMember } from './organism'

export interface UserSimple {
    username: string;
    full_name: string | null;
    avatar: string | null;
    dateJoined?: string;
}

/**
 * User complet tel que renvoyé par users.serializers.CustomUserSerializer.
 * `organisms` (M2M through OrganismMember) est sérialisé en liste de PK.
 */
export interface UserFull extends UserSimple {
    first_name: string;
    last_name: string;
    full_name: string;
    email: string;
    phone: string;
    organisms: number[];
    organismmember_set: OrganismMember[];
    areas: NomenclatureItem[];
}

export interface Credentials {
    username: string;
    password: string;
}

export interface SignUpFormData {
    username: string;
    password: string;
    first_name: string;
    last_name: string;
    email: string;
    organisms?: string;
    phone?: string;
    areas: number[];
}

export interface Tokens {
    access: string;
    refresh: string;
}
