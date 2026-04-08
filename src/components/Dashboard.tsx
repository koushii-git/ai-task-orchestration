/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { EnvironmentState, Difficulty } from '../types';
import { motion } from 'motion/react';
import { Clock, TrendingUp, AlertCircle, CheckCircle, List } from 'lucide-react';

interface DashboardProps {
  state: EnvironmentState;
  difficulty: Difficulty;
  onDifficultyChange: (difficulty: Difficulty) => void;
  onReset: () => void;
  graderScore: number;
}

export const Dashboard: React.FC<DashboardProps> = ({ state, difficulty, onDifficultyChange, onReset, graderScore }) => {
  const progress = (state.currentTime / 100) * 100;
  const stepsProgress = (state.currentStep / state.maxSteps) * 100;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 p-6 bg-white rounded-2xl shadow-sm border border-gray-100">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-indigo-50 rounded-xl">
            <TrendingUp className="w-6 h-6 text-indigo-600" />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500 uppercase tracking-wider">Total Reward</p>
            <h2 className="text-3xl font-bold text-gray-900">{state.totalReward.toFixed(1)}</h2>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="p-3 bg-green-50 rounded-xl">
            <CheckCircle className="w-6 h-6 text-green-600" />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500 uppercase tracking-wider">Grader Score</p>
            <h2 className="text-3xl font-bold text-gray-900">{(graderScore * 100).toFixed(1)}%</h2>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="p-3 bg-blue-50 rounded-xl">
            <Clock className="w-6 h-6 text-blue-600" />
          </div>
          <div className="w-48">
            <div className="flex justify-between mb-1">
              <span className="text-xs font-medium text-gray-500">Time: {state.currentTime}h / 100h</span>
            </div>
            <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                className="bg-blue-600 h-full"
              />
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="p-3 bg-purple-50 rounded-xl">
            <List className="w-6 h-6 text-purple-600" />
          </div>
          <div className="w-48">
            <div className="flex justify-between mb-1">
              <span className="text-xs font-medium text-gray-500">Steps: {state.currentStep} / {state.maxSteps}</span>
            </div>
            <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${stepsProgress}%` }}
                className="bg-purple-600 h-full"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 p-4 bg-indigo-900 rounded-2xl text-white">
        <div className="flex items-center gap-4">
          <span className="text-sm font-medium opacity-80">Environment Level:</span>
          <div className="flex gap-2">
            {(['easy', 'medium', 'hard'] as Difficulty[]).map((d) => (
              <button
                key={d}
                onClick={() => onDifficultyChange(d)}
                className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition-all ${
                  difficulty === d
                    ? 'bg-white text-indigo-900 shadow-lg'
                    : 'bg-indigo-800 text-indigo-200 hover:bg-indigo-700'
                }`}
              >
                {d.charAt(0).toUpperCase() + d.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <button
          onClick={onReset}
          className="px-6 py-2 bg-indigo-600 hover:bg-indigo-500 rounded-xl text-sm font-bold shadow-lg transition-all active:scale-95"
        >
          Reset Environment
        </button>
      </div>

      {state.done && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="p-6 bg-amber-50 border-2 border-amber-200 rounded-2xl flex items-center gap-4"
        >
          <AlertCircle className="w-8 h-8 text-amber-600" />
          <div>
            <h3 className="text-lg font-bold text-amber-900">Episode Finished</h3>
            <p className="text-amber-800">Final Score: {(graderScore * 100).toFixed(1)}% | Total Reward: {state.totalReward.toFixed(1)}</p>
          </div>
        </motion.div>
      )}
    </div>
  );
};
