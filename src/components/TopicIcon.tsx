import { Mail, FileText, Target, Table2 } from 'lucide-react';
import type { TopicId } from '../data/workLessons';

export function TopicIcon({ topicId, className = 'w-5 h-5' }: { topicId: TopicId; className?: string }) {
  switch (topicId) {
    case 'email':
      return <Mail className={className} />;
    case 'summary':
      return <FileText className={className} />;
    case 'planning':
      return <Target className={className} />;
    case 'data':
      return <Table2 className={className} />;
  }
}
