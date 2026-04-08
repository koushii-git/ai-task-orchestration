/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Task, Priority, TaskStatus } from '../types';
import { motion } from 'motion/react';
import { AlertCircle, CheckCircle, Clock, List } from 'lucide-react';

interface TaskCardProps {
  task: Task;
  onExecute: (taskId: string) => void;
  onReprioritize: (taskId: string, newPriority: Priority) => void;
  disabled: boolean;
  canExecute: boolean;
}

const PRIORITY_COLORS: Record<Priority, string> = {
  low: 'bg-blue-100 text-blue-800 border-blue-200',
  medium: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  high: 'bg-red-100 text-red-800 border-red-200',
};

const STATUS_ICONS: Record<TaskStatus, React.ReactNode> = {
  pending: <Clock className="w-4 h-4 text-gray-500" />,
  completed: <CheckCircle className="w-4 h-4 text-green-500" />,
  failed: <AlertCircle className="w-4 h-4 text-red-500" />,
};

export const TaskCard: React.FC<TaskCardProps> = ({ task, onExecute, onReprioritize, disabled, canExecute }) => {
  const isPending = task.status === 'pending';

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`p-4 rounded-xl border-2 transition-all ${
        task.status === 'completed'
          ? 'bg-green-50 border-green-200'
          : task.status === 'failed'
          ? 'bg-red-50 border-red-200'
          : 'bg-white border-gray-100 shadow-sm hover:shadow-md'
      }`}
    >
      <div className="flex justify-between items-start mb-2">
        <h3 className="font-semibold text-gray-900">{task.title}</h3>
        <span className={`px-2 py-0.5 rounded-full text-xs font-medium border ${PRIORITY_COLORS[task.priority]}`}>
          {task.priority.toUpperCase()}
        </span>
      </div>

      <div className="space-y-2 text-sm text-gray-600 mb-4">
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4" />
          <span>Duration: {task.duration}h | Deadline: {task.deadline}h</span>
        </div>
        {task.dependencies.length > 0 && (
          <div className="flex items-center gap-2">
            <List className="w-4 h-4" />
            <span>Depends on: {task.dependencies.join(', ')}</span>
          </div>
        )}
        <div className="flex items-center gap-2">
          {STATUS_ICONS[task.status]}
          <span className="capitalize">Status: {task.status}</span>
        </div>
      </div>

      {isPending && (
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => onExecute(task.id)}
            disabled={disabled || !canExecute}
            className="flex-1 px-3 py-1.5 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {canExecute ? 'Execute' : 'Locked'}
          </button>
          <div className="flex gap-1">
            {(['low', 'medium', 'high'] as Priority[]).map((p) => (
              <button
                key={p}
                onClick={() => onReprioritize(task.id, p)}
                disabled={disabled || task.priority === p}
                className={`px-2 py-1 rounded text-[10px] font-bold uppercase transition-colors ${
                  task.priority === p
                    ? 'bg-gray-200 text-gray-500 cursor-default'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {p[0]}
              </button>
            ))}
          </div>
        </div>
      )}
    </motion.div>
  );
};
