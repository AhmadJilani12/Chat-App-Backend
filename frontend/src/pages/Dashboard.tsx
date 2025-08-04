import React from 'react';
import { useAuth } from '../contexts/AuthContext';

const Dashboard: React.FC = () => {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">
          Welcome back, {user?.fullName}!
        </h1>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="card">
            <h3 className="text-lg font-semibold mb-2">My Courses</h3>
            <p className="text-gray-600">View your enrolled courses</p>
          </div>
          <div className="card">
            <h3 className="text-lg font-semibold mb-2">Progress</h3>
            <p className="text-gray-600">Track your learning progress</p>
          </div>
          <div className="card">
            <h3 className="text-lg font-semibold mb-2">Certificates</h3>
            <p className="text-gray-600">Your earned certificates</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;