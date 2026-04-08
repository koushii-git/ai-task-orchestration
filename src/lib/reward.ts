/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Priority, Task } from '../types';

export const PRIORITY_WEIGHTS: Record<Priority, number> = {
  low: 1,
  medium: 2,
  high: 5,
};

export const computeReward = (task: Task, currentTime: number): number => {
  let reward = 10 * PRIORITY_WEIGHTS[task.priority];
  
  // Bonus for finishing before deadline
  if (currentTime <= task.deadline) {
    reward += 5;
  } else {
    reward -= 20; // Penalty for tardiness
  }

  return reward;
};

export const computeGraderScore = (tasks: Task[], currentTime: number): number => {
  const completedTasks = tasks.filter(t => t.status === 'completed');
  const totalTasks = tasks.length;
  
  if (totalTasks === 0) return 0;

  const completionRatio = completedTasks.length / totalTasks;
  const onTimeCompletion = completedTasks.filter(t => t.completedAt! <= t.deadline).length / totalTasks;
  
  // Efficiency: (Optimal Time / Actual Time)
  const optimalTime = tasks.reduce((acc, t) => acc + t.duration, 0);
  const efficiency = Math.min(1, optimalTime / Math.max(1, currentTime));

  return (completionRatio * 0.4) + (onTimeCompletion * 0.4) + (efficiency * 0.2);
};
