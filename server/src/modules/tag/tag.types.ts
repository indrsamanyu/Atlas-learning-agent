export interface CreateTagBody {
  name: string;
  color?: string;
}

export interface UpdateTagBody {
  name?: string;
  color?: string | null;
}
