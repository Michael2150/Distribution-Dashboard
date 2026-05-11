export interface User {
    id: number;
    name: string;
    email: string;
    created_at: Date;
}

export interface CreateUserBody {
    name: string;
    email: string;
}

export interface UpdateUserBody {
    name?: string;
    email?: string;
}
