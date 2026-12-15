import { Metadata } from 'next';
import { YouPassExamView } from '@/components/exam/YouPassExamView';

export const metadata: Metadata = {
  title: 'YouPass Exam Platform - 2,640+ Real IELTS Tests',
  description:
    'Kho luyện đề 4 kỹ năng Reading, Listening, Writing, Speaking chuẩn YouPass và Cambridge IELTS kèm giải thích 4 bước & Dictation.',
};

export default function YouPassPage() {
  return <YouPassExamView />;
}
