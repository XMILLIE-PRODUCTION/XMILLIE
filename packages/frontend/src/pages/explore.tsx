import React from 'react';
import { Layout } from '@components/Layout';
import { motion } from 'framer-motion';

const Explore: React.FC = () => {
  return (
    <Layout title="Explore - XMillie">
      <div className="min-h-screen bg-slate-50 p-8">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="max-w-7xl mx-auto"
        >
          <h1 className="text-4xl font-bold mb-8 text-slate-900">Explore</h1>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Placeholder cards for feed items */}
            {Array.from({ length: 9 }).map((_, index) => (
              <motion.div
                key={index}
                whileHover={{ scale: 1.05 }}
                className="card h-64 bg-gradient-to-br from-slate-200 to-slate-300 flex items-center justify-center cursor-pointer"
              >
                <p className="text-xl font-semibold text-slate-600">Post {index + 1}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </Layout>
  );
};

export default Explore;
