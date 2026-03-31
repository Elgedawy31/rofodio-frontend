import React from "react";
import { motion } from "framer-motion";
import { Sparkles, Rocket } from "lucide-react";

interface UniComingSoonProps {
  className?: string;
  size?: "sm" | "md" | "lg";
  position?: "left" | "center" | "right";
}

function UniComingSoon({ className = "", size = "sm", position = "center" }: UniComingSoonProps) {
  const sizeClasses = {
    sm: {
      container: "px-2 py-1",
      text: "text-xs",
      icon: "w-3 h-3",
      gap: "gap-1",
      trail: "w-2 h-2 -bottom-0.5 -left-0.5",
      particle: "w-1.5 h-1.5 -bottom-1",
    },
    md: {
      container: "px-4 py-1.5",
      text: "text-sm",
      icon: "w-4 h-4",
      gap: "gap-2",
      trail: "w-3 h-3 -bottom-1 -left-0.5",
      particle: "w-2 h-2 -bottom-2",
    },
    lg: {
      container: "px-5 py-2",
      text: "text-base",
      icon: "w-5 h-5",
      gap: "gap-3",
      trail: "w-4 h-4 -bottom-1.5 -left-0.5",
      particle: "w-2.5 h-2.5 -bottom-2.5",
    },
  };

  const positionClasses = {
    left: "left-3",
    center: "left-1/2 !-translate-x-1/2",
    right: "right-3",
  };

  const classes = sizeClasses[size];

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`absolute top-3 ${positionClasses[position]} z-20 ${className}`}>
      <motion.div
        className="relative group cursor-pointer"
        whileHover={{ scale: 1.05 }}
        transition={{ type: "spring", stiffness: 400, damping: 17 }}>
        {/* Glass background with enhanced blur */}
        <div className="absolute inset-0 bg-white/15 dark:bg-black/15 backdrop-blur-xl rounded-full" />

        {/* Gradient border with animation */}
        <div
          className="absolute inset-0 rounded-full overflow-hidden animate-gradient"
          style={{
            background: `linear-gradient(90deg, 
              hsl(var(--primary-500)) 0%, 
              hsl(var(--secondary-500)) 50%, 
              hsl(var(--primary-500)) 100%
            )`,
            backgroundSize: "200% 100%",
          }}
        />

        {/* Inner content container with enhanced glass effect */}
        <div
          className={`relative ${classes.container} m-[1px] rounded-full bg-white/95 dark:bg-gray-900/95 backdrop-blur-xl flex items-center ${classes.gap} shadow-lg`}>
          {/* Animated rocket with enhanced effects */}
          <motion.div
            animate={{
              y: [0, -3, 0],
              rotate: [0, -8, 0],
            }}
            transition={{
              duration: 2.5,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="relative">
            <Rocket className={`${classes.icon} text-primary-500 dark:text-primary-400`} />
            {/* Enhanced animated trail */}
            <motion.div
              animate={{
                opacity: [0.4, 0.8, 0.4],
                scale: [0.8, 1.2, 0.8],
              }}
              transition={{
                duration: 1.5,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className={`absolute ${classes.trail} bg-gradient-to-t from-primary-500/60 to-transparent rounded-full blur-md`}
            />
            {/* Additional particle effect */}
            <motion.div
              animate={{
                opacity: [0, 0.5, 0],
                scale: [0.5, 1.5, 0.5],
                x: [-2, 2, -2],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className={`absolute ${classes.particle} left-1 bg-primary-400/30 rounded-full blur-sm`}
            />
          </motion.div>

          {/* Text with enhanced gradient effect */}
          <span
            className={`${classes.text} font-semibold bg-gradient-to-r from-primary-600 via-secondary-500 to-primary-600 dark:from-primary-400 dark:via-secondary-400 dark:to-primary-400 bg-clip-text text-transparent bg-[length:200%_100%] animate-gradient`}>
            Coming Soon
          </span>

          {/* Enhanced animated sparkles */}
          <motion.div
            animate={{
              scale: [1, 1.3, 1],
              rotate: [0, 20, 0],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              repeatType: "reverse",
              ease: "easeInOut",
            }}>
            <Sparkles className={`${classes.icon} text-secondary-500 dark:text-secondary-400`} />
            {/* Additional sparkle effect */}
            <motion.div
              animate={{
                opacity: [0, 0.5, 0],
                scale: [0.8, 1.5, 0.8],
              }}
              transition={{
                duration: 1.5,
                repeat: Infinity,
                ease: "easeOut",
              }}
              className="absolute inset-0 bg-secondary-400/30 rounded-full blur-md"
            />
          </motion.div>
        </div>

        {/* Enhanced glow effect */}
        <div className="absolute inset-0 bg-gradient-to-r from-primary-500/30 via-secondary-500/30 to-primary-500/30 blur-2xl -z-10 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      </motion.div>
    </motion.div>
  );
}

export default UniComingSoon;
