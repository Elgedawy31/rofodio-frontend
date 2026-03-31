
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";;
import {useThemeProvider} from "../context/ThemeContext"

function NotFound() {
  // Using useTheme hook to ensure the component re-renders when theme changes
  useThemeProvider();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 px-4">
      <div className="text-center max-w-3xl">
        {/* Animated 404 */}
        <motion.div
          className="relative"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}>
          <motion.div
            className="text-9xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-700 dark:from-blue-400 dark:to-indigo-500"
            initial={{ y: -50 }}
            animate={{ y: 0 }}
            transition={{
              type: "spring",
              stiffness: 100,
              delay: 0.1,
            }}>
            404
          </motion.div>

          {/* Decorative elements */}
          <motion.div
            className="absolute -top-16 -right-10 w-24 h-24 rounded-full bg-blue-100 dark:bg-blue-900"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          />
          <motion.div
            className="absolute -bottom-10 -left-10 w-16 h-16 rounded-full bg-indigo-100 dark:bg-indigo-900"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          />
        </motion.div>

        {/* Message */}
        <motion.h2
          className="mt-8 text-2xl font-semibold text-gray-800 dark:text-gray-100"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}>
          Page Not Found
        </motion.h2>

        <motion.p
          className="mt-4 text-gray-600 dark:text-gray-400 mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.5 }}>
          The page you are looking for doesn't exist or has been moved.
        </motion.p>

        {/* Button */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.6 }}>
          {/* <Link to={`/teamApp`}> */}
          <motion.button onClick={() => navigate(-1)}
            className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-700 dark:from-blue-500 dark:to-indigo-600 text-white font-medium rounded-lg shadow-md hover:shadow-lg focus:outline-none"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}>
            Go Back
          </motion.button>
          {/* </Link> */}
        </motion.div>

        {/* Animated lines */}
        <div className="relative mt-16">
          {[...Array(3)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute left-1/2 h-0.5 bg-gray-200 dark:bg-gray-700"
              style={{
                width: `${(i + 1) * 100}px`,
                top: `${i * 10}px`,
                x: "-50%",
              }}
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{
                duration: 0.8,
                delay: 0.7 + i * 0.1,
                ease: "easeOut",
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export default NotFound;
