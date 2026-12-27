import { Routes, Route, useLocation } from 'react-router'
import { AnimatePresence, MotionConfig, motion } from 'framer-motion'

import App from './App.jsx'
import Garden from './Garden.jsx'
import Diary from './Diary.jsx'
import Graveyard from './Graveyard.jsx'
import PlantPage from './PlantPage';

// Fades the old page out, then the new one in. Only opacity is animated:
// a transform here would break the position: fixed elements inside pages.
function AnimatedRoutes() {
  const location = useLocation();

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence mode="wait" onExitComplete={() => window.scrollTo(0, 0)}>
        <motion.div
          key={location.pathname}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, transition: { duration: 0.35, ease: 'easeOut' } }}
          exit={{ opacity: 0, transition: { duration: 0.25, ease: 'easeIn' } }}
        >
          <Routes location={location}>
            <Route path="/" element={<App />} />
            <Route path="garden" element={<Garden />} />
            <Route path="diary" element={<Diary />} />
            <Route path="graveyard" element={<Graveyard />} />
            <Route path="/plants/:id" element={<PlantPage />} />
          </Routes>
        </motion.div>
      </AnimatePresence>
    </MotionConfig>
  );
}

export default AnimatedRoutes;
