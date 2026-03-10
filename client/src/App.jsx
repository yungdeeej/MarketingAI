import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Generate from './pages/Generate';
import ContentCalendar from './pages/Calendar';
import Campaigns from './pages/Campaigns';
import Assets from './pages/Assets';
import Analytics from './pages/Analytics';
import BrandSetup from './pages/BrandSetup';
import Competitors from './pages/Competitors';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/generate" element={<Generate />} />
        <Route path="/calendar" element={<ContentCalendar />} />
        <Route path="/campaigns" element={<Campaigns />} />
        <Route path="/assets" element={<Assets />} />
        <Route path="/analytics" element={<Analytics />} />
        <Route path="/competitors" element={<Competitors />} />
        <Route path="/brand" element={<BrandSetup />} />
      </Route>
    </Routes>
  );
}
