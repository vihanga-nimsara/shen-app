import * as React from 'react'
import { motion } from 'framer-motion'

import { cn } from '@/lib/utils'

// Animation variants for the container to stagger children
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.1
    }
  }
}

// Animation variants for each grid item
const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      type: 'spring' as const,
      stiffness: 100,
      damping: 10
    }
  }
}

interface BentoGridShowcaseProps {
  /** Slot for the tall card (e.g., Integration) */
  integration: React.ReactNode
  /** Slot for the top-middle card (e.g., Trackers) */
  trackers: React.ReactNode
  /** Slot for the top-right card (e.g., Statistic) */
  statistic: React.ReactNode
  /** Slot for the middle-middle card (e.g., Focus) */
  focus: React.ReactNode
  /** Slot for the middle-right card (e.g., Productivity) */
  productivity: React.ReactNode
  /** Slot for the wide bottom card (e.g., Shortcuts) */
  shortcuts: React.ReactNode
  /** Optional class names for the grid container */
  className?: string
}

/**
 * Bento grid from the pasted BentoGridShowcase: six slots in a 3-column,
 * 3-row layout with a tall left card and a wide bottom card.
 */
export const BentoGridShowcase = ({
  integration,
  trackers,
  statistic,
  focus,
  productivity,
  shortcuts,
  className
}: BentoGridShowcaseProps) => {
  return (
    <motion.section
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className={cn(
        'grid w-full grid-cols-1 gap-6 md:grid-cols-3',
        'md:grid-rows-3',
        'auto-rows-[minmax(170px,auto)]',
        className
      )}
    >
      <motion.div variants={itemVariants} className="md:col-span-1 md:row-span-3">
        {integration}
      </motion.div>

      <motion.div variants={itemVariants} className="md:col-span-1 md:row-span-1">
        {trackers}
      </motion.div>

      <motion.div variants={itemVariants} className="md:col-span-1 md:row-span-1">
        {statistic}
      </motion.div>

      <motion.div variants={itemVariants} className="md:col-span-1 md:row-span-1">
        {focus}
      </motion.div>

      <motion.div variants={itemVariants} className="md:col-span-1 md:row-span-1">
        {productivity}
      </motion.div>

      <motion.div variants={itemVariants} className="md:col-span-2 md:row-span-1">
        {shortcuts}
      </motion.div>
    </motion.section>
  )
}

export default BentoGridShowcase
