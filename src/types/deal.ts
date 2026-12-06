export type DealStatus = 'active' | 'closed';

export interface Deal {
    id: string;
    personName: string;
    personPhone?: string;
    condition: string;
    photoUri?: string;
    deadline: string;
    status: DealStatus;
    createdAt: string;
}

export interface DealSection {
    title: string;
    status: DealStatus;
    data: Deal[];
}