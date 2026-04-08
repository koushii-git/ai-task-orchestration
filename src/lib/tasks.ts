/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Task, Difficulty } from '../types';

export const getTasksByDifficulty = (difficulty: Difficulty): Task[] => {
  switch (difficulty) {
    case 'easy':
      return [
        { id: '1', title: 'Data Entry', priority: 'low', deadline: 40, duration: 10, dependencies: [], status: 'pending' },
        { id: '2', title: 'Email Cleanup', priority: 'medium', deadline: 60, duration: 15, dependencies: [], status: 'pending' },
        { id: '3', title: 'Report Draft', priority: 'high', deadline: 80, duration: 20, dependencies: [], status: 'pending' },
      ];
    case 'medium':
      return [
        { id: '1', title: 'Requirement Gathering', priority: 'high', deadline: 30, duration: 10, dependencies: [], status: 'pending' },
        { id: '2', title: 'System Design', priority: 'high', deadline: 50, duration: 15, dependencies: ['1'], status: 'pending' },
        { id: '3', title: 'Implementation', priority: 'medium', deadline: 80, duration: 30, dependencies: ['2'], status: 'pending' },
        { id: '4', title: 'Documentation', priority: 'low', deadline: 100, duration: 10, dependencies: ['3'], status: 'pending' },
        { id: '5', title: 'Testing', priority: 'medium', deadline: 90, duration: 15, dependencies: ['3'], status: 'pending' },
      ];
    case 'hard':
      return [
        { id: '1', title: 'Critical Bug Fix', priority: 'high', deadline: 20, duration: 10, dependencies: [], status: 'pending' },
        { id: '2', title: 'Server Migration', priority: 'high', deadline: 50, duration: 25, dependencies: [], status: 'pending' },
        { id: '3', title: 'Security Audit', priority: 'medium', deadline: 70, duration: 20, dependencies: ['2'], status: 'pending' },
        { id: '4', title: 'Feature Development', priority: 'medium', deadline: 90, duration: 30, dependencies: ['1'], status: 'pending' },
        { id: '5', title: 'User Feedback Analysis', priority: 'low', deadline: 100, duration: 15, dependencies: [], status: 'pending' },
        { id: '6', title: 'Marketing Campaign', priority: 'low', deadline: 100, duration: 20, dependencies: ['4'], status: 'pending' },
      ];
    default:
      return [];
  }
};
