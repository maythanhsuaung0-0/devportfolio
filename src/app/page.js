import RobotPortfolio from '@/components/RobotPortfolio';
import localPortfolio from '../../public/data.json';
import { buildNotebookPages } from '../../utils/notebookPages';
import { getPortfolioData } from '../../utils/portfolio';
import '../styles/robot-portfolio.css';
import '../styles/about-notebook.css';

export const revalidate = 60;

export default async function Home() {
  const { projects = [], experience = [], education = [] } = await getPortfolioData();
  const notebook = buildNotebookPages({ experience, education }, { legacyFallback: experience === localPortfolio.experience });
  return <RobotPortfolio projects={projects} notebook={notebook} />;
}
