import React from 'react';
import { Layout } from '@components/Layout';
import { ProtectedRoute } from '@hooks/useProtectedRoute';
import { useAuthStore } from '@stores/auth.store';
import { motion } from 'framer-motion';

const Dashboard: React.FC = () => {
  const user = useAuthStore((state) => state.user);

  return (
    <ProtectedRoute>
      <Layout title="Dashboard - XMillie">
        <div className="min-h-screen bg-slate-50 p-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-7xl mx-auto"
          >
            <h1 className="text-4xl font-bold mb-8 text-slate-900">
              Welcome, {user?.profile.displayName}!
            </h1>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
              {[
                { label: 'Followers', value: '0', color: 'bg-blue-500' },
                { label: 'Following', value: '0', color: 'bg-green-500' },
                { label: 'Fans', value: '0', color: 'bg-purple-500' },
                { label: 'Total Earnings', value: '$0', color: 'bg-pink-500' },
              ].map((stat, index) => (
                <motion.div
                  key={index}
                  whileHover={{ scale: 1.05 }}
                  className="card cursor-pointer"
                >
                  <div className={`${stat.color} text-white rounded-lg p-4 mb-4`}>
                    <p className="text-sm opacity-80">{stat.label}</p>
                    <p className="text-3xl font-bold">{stat.value}</p>
                  </div>
                </motion.div>
              ))}
            </div>

            <div className="card">
              <h2 className="text-2xl font-bold mb-4">Quick Actions</h2>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                {[
                  { title: 'Create Post', emoji: '📝' },
                  { title: 'Start Livestream', emoji: '🔴' },
                  { title: 'Send Message', emoji: '💬' },
                  { title: 'View Analytics', emoji: '📊' },
                ].map((action, index) => (
                  <motion.button
                    key={index}
                    whileHover={{ scale: 1.05 }}
                    className="p-4 rounded-lg bg-slate-100 hover:bg-indigo-100 transition-colors text-center"
                  >
                    <div className="text-3xl mb-2">{action.emoji}</div>
                    <div className="font-semibold text-slate-900">{action.title}</div>
                  </motion.button>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </Layout>
    </ProtectedRoute>
  );
};

export default Dashboard;
