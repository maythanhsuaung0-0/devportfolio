import { redirect } from 'next/navigation';
import { getPortfolioData } from '../../../utils/portfolio';

export default async function ResumePage() {
  const { resumeUrl } = await getPortfolioData();

  if (resumeUrl) {
    redirect(resumeUrl);
  }

  return (
    <main className="mx-[20%] w-[60%] py-6">
      Resume is not available yet.
    </main>
  );
}
