import { Metadata } from 'next';
import { YouPassExamView } from '@/components/exam/YouPassExamView';

export const metadata: Metadata = {
  title: 'Hoc_IELTS • YouPass Exam Platform (2,640+ Real IELTS Tests)',
  description:
    'Kho luyện đề 4 kỹ năng Reading (581+), Listening (757+), Writing (904+), Speaking (399+) và trọn bộ Cambridge IELTS.',
};

export default function HomePage() {
  return <YouPassExamView />;
}
