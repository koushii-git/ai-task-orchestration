/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useMemo } from 'react';
import { TaskEnvironment } from './lib/environment';
import { Action, Difficulty, EnvironmentState, Priority } from './types';
import { Dashboard } from './components/Dashboard';
import { TaskCard } from './components/TaskCard';
import { ActionHistory } from './components/ActionHistory';
import { motion } from 'motion/react';
import { Layout, Play, SkipForward, Info, Github } from 'lucide-react';

export default function App() {
  const [difficulty, setDifficulty] = useState<Difficulty>('easy');
  const env = useMemo(() => new TaskEnvironment(difficulty), [difficulty]);
  const [state, setState] = useState<EnvironmentState>(env.getState());
  const [graderScore, setGraderScore] = useState(0);

  const handleAction = (action: Action) => {
    if (state.done) return;
    const result = env.step(action);
    setState(result.observation);
    setGraderScore(env.getGraderScore());
  };

  const handleReset = () => {
    const newState = env.reset(difficulty);
    setState(newState);
    setGraderScore(0);
  };

  const handleDifficultyChange = (d: Difficulty) => {
    setDifficulty(d);
  };

  useEffect(() => {
    handleReset();
  }, [difficulty]);

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 font-sans selection:bg-indigo-100">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
              <Layout className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-gray-900">
              OpenEnv <span className="text-indigo-600 font-medium">Task Orchestration</span>
            </h1>
          </div>
          <div className="flex items-center gap-4">
            <a
              href="#"
              className="text-sm font-medium text-gray-500 hover:text-gray-900 flex items-center gap-1 transition-colors"
            >
              <Info className="w-4 h-4" /> Documentation
            </a>
            <a
              href="#"
              className="p-2 text-gray-400 hover:text-gray-900 transition-colors"
            >
              <Github className="w-5 h-5" />
            </a>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Column: Main Environment View */}
          <div className="lg:col-span-8 space-y-8">
            <Dashboard
              state={state}
              difficulty={difficulty}
              onDifficultyChange={handleDifficultyChange}
              onReset={handleReset}
              graderScore={graderScore}
            />

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                  <Play className="w-5 h-5 text-indigo-600" /> Task Queue
                </h2>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleAction({ type: 'skip' })}
                    disabled={state.done}
                    className="px-4 py-2 bg-white border border-gray-200 rounded-xl text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50 transition-all flex items-center gap-2"
                  >
                    <SkipForward className="w-4 h-4" /> Skip Step
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {state.tasks.map((task) => {
                  const canExecute = task.dependencies.every((depId) => {
                    const dep = state.tasks.find((t) => t.id === depId);
                    return dep && dep.status === 'completed';
                  });

                  return (
                    <TaskCard
                      key={task.id}
                      task={task}
                      onExecute={(taskId) => handleAction({ type: 'execute_task', taskId })}
                      onReprioritize={(taskId, newPriority) =>
                        handleAction({ type: 'reprioritize', taskId, newPriority })
                      }
                      disabled={state.done}
                      canExecute={canExecute}
                    />
                  );
                })}
              </div>
            </div>

            {/* Environment Info */}
            <div className="p-6 bg-indigo-50 rounded-2xl border border-indigo-100">
              <h3 className="text-lg font-bold text-indigo-900 mb-2 flex items-center gap-2">
                <Info className="w-5 h-5" /> About this Environment
              </h3>
              <p className="text-indigo-800 text-sm leading-relaxed">
                This environment simulates a task orchestration workflow. AI agents must decide which tasks to execute,
                when to skip, and how to prioritize based on deadlines, durations, and dependencies.
                Rewards are granted for efficient completion and penalized for missed deadlines or invalid actions.
              </p>
              <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-3 bg-white rounded-xl border border-indigo-200">
                  <p className="text-xs font-bold text-indigo-400 uppercase mb-1">Observation</p>
                  <p className="text-sm text-indigo-900">Full state visibility of all tasks and time.</p>
                </div>
                <div className="p-3 bg-white rounded-xl border border-indigo-200">
                  <p className="text-xs font-bold text-indigo-400 uppercase mb-1">Action Space</p>
                  <p className="text-sm text-indigo-900">Discrete actions: Execute, Skip, Reprioritize.</p>
                </div>
                <div className="p-3 bg-white rounded-xl border border-indigo-200">
                  <p className="text-xs font-bold text-indigo-400 uppercase mb-1">Reward Signal</p>
                  <p className="text-sm text-indigo-900">Sparse for completion, dense for efficiency.</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Action History & Stats */}
          <div className="lg:col-span-4 space-y-8">
            <div className="h-[600px]">
              <ActionHistory history={state.history} />
            </div>

            <div className="p-6 bg-white rounded-2xl shadow-sm border border-gray-100">
              <h3 className="font-bold text-gray-900 mb-4">Environment Constraints</h3>
              <ul className="space-y-3">
                <li className="flex items-start gap-3 text-sm">
                  <div className="w-1.5 h-1.5 rounded-full bg-indigo-600 mt-1.5" />
                  <span className="text-gray-600">Max steps per episode: <span className="font-bold text-gray-900">{state.maxSteps}</span></span>
                </li>
                <li className="flex items-start gap-3 text-sm">
                  <div className="w-1.5 h-1.5 rounded-full bg-indigo-600 mt-1.5" />
                  <span className="text-gray-600">Total time budget: <span className="font-bold text-gray-900">100h</span></span>
                </li>
                <li className="flex items-start gap-3 text-sm">
                  <div className="w-1.5 h-1.5 rounded-full bg-indigo-600 mt-1.5" />
                  <span className="text-gray-600">Dependency violation penalty: <span className="font-bold text-red-600">-10</span></span>
                </li>
                <li className="flex items-start gap-3 text-sm">
                  <div className="w-1.5 h-1.5 rounded-full bg-indigo-600 mt-1.5" />
                  <span className="text-gray-600">Missed deadline penalty: <span className="font-bold text-red-600">-10</span></span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 py-8 mt-12">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-sm text-gray-500">
            OpenEnv Benchmark Environment &copy; 2026. Built for AI Agent Evaluation.
          </p>
        </div>
      </footer>
    </div>
  );
}
