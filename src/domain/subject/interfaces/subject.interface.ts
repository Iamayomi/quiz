export interface SubjectSnapshotProps {
  id?: string;
  subject_name: string;
}

export interface SubjectProps extends SubjectSnapshotProps {
  created_at?: Date;
  updated_at?: Date;
}

export interface SubjectResponse {
  id: string;
  subject_name: string;
  created_at: Date;
  updated_at: Date;
}

export interface AdminDeleteSubjectResponse {
  success: boolean;
}

export interface GetSubjectResponse {
  subject: SubjectResponse;
}

export interface AdminUpdateSubjectResponse {
  subject: SubjectResponse;
}

export interface GetSubjectsResponse {
  subjects: SubjectResponse[];
  total_count?: number;
  page?: number;
  limit?: number;
  total_pages?: number;
  has_next_page?: boolean;
  has_previous_page?: boolean;
  request?: Record<string, any>;
}
