export interface Document {
  id: string;
  title: string;
  content: string;
  created_at: string;
  updated_at: string;
}

export interface CommentThread {
  id: string;
  document_id: string;
  quoted_text: string;
  is_resolved: boolean;
  resolved_at: string | null;
  created_at: string;
}

export interface Comment {
  id: string;
  thread_id: string;
  author_name: string;
  body: string;
  created_at: string;
  updated_at: string;
}

export interface Suggestion {
  id: string;
  document_id: string;
  author_name: string;
  original_text: string;
  suggested_text: string;
  status: 'pending' | 'accepted' | 'rejected';
  created_at: string;
  updated_at: string;
}

export interface DocumentVersion {
  id: string;
  document_id: string;
  content: string;
  title: string;
  version_number: number;
  created_at: string;
}

export type CommentThreadWithComments = CommentThread & {
  comments: Comment[];
};
