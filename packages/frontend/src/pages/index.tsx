import React from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { Layout } from '@components/Layout';
import { motion } from 'framer-motion';

const Home: React.FC = () => {
  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 },
  };

  return (
    <Layout>
      <div className="min-h-screen bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <motion.div
            variants={container}
            initial="hidden"
            animate="show"
            className="text-center text-white"
          >
            <motion.h1 variants={item} className="text-6xl font-bold mb-6">
              Welcome to XMillie
            </motion.h1>
            <motion.p variants={item} className="text-2xl mb-8 opacity-90">
              The Next-Generation AI-Powered Global Super App
            </motion.p>
            <motion.div variants={item} className="flex gap-4 justify-center">
              <Link href="/register">
                <button className="btn btn-primary btn-lg bg-white text-indigo-600 hover:bg-slate-100">
                  Get Started
                </button>
              </Link>
              <Link href="/login">
                <button className="btn btn-secondary btn-lg border-2 border-white text-white hover:bg-white hover:bg-opacity-10">
                  Sign In
                </button>
              </Link>
            </motion.div>
          </motion.div>
        </div>

        {/* Features Section */}
        <div className="bg-white py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-4xl font-bold text-center mb-12 text-slate-900">
              Powerful Features
            </h2>
            <motion.div
              variants={container}
              initial="hidden"
              animate="show"
              className="grid grid-cols-1 md:grid-cols-3 gap-8"
            >
              {[
                {
                  title: 'Real-Time Messaging',
                  description: 'Connect instantly with millions of users worldwide',
                },
                {
                  title: 'Live Streaming',
                  description: 'Share your moments with the world in real-time',
                },
                {
                  title: 'Creator Economy',
                  description: 'Monetize your content and build your community',
                },
              ].map((feature, index) => (
                <motion.div
                  key={index}
                  variants={item}
                  className="card hover:shadow-2xl transition-shadow"
                >
                  <h3 className="text-xl font-bold mb-2 text-indigo-600">
                    {feature.title}
                  </h3>
                  <p className="text-slate-600">{feature.description}</p>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Home;
