import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';
import News from './pages/News';
import Post from './pages/Post';
import PetitionForm from './pages/PetitionForm';
import PetitionQuery from './pages/PetitionQuery';
import About from './pages/About';
import Contact from './pages/Contact';
import Faq from './pages/Faq';

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/news" element={<News />} />
        <Route path="/news/:id" element={<Post />} />
        <Route path="/petition" element={<PetitionForm />} />
        <Route path="/petition/query" element={<PetitionQuery />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/faq" element={<Faq />} />
      </Routes>
    </Layout>
  );
}
