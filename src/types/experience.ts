export interface Role {
  title: string;
  period: string;
  responsibilities: string[];
}

export interface Experience {
  id: string;
  company: string;
  location: string;
  roles: Role[];
  period: string;
}
