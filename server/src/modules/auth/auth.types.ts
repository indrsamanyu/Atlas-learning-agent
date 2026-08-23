export interface AuthUserProfile {
  id: string;
  supabaseId: string;
  name: string;
  email: string;
  avatar: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface BootstrapUserBody {
  name: string;
  email: string;
  avatar?: string;
}

export interface UpdateProfileBody {
  name?: string;
  avatar?: string | null;
}
