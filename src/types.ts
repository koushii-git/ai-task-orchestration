/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type Priority = 'low' | 'medium' | 'high';
export type TaskStatus = 'pending' | 'completed' | 'failed';

export interface Task {
  id: string;
  title: string;
  priority: Priority;
  deadline: number;
  duration: number;
  dependencies: string[];
  status: TaskStatus;
  completedAt?: number;
}

export interface EnvironmentState {
  currentTime: number;
  remainingTime: number;
  tasks: Task[];
  totalReward: number;
  lastReward: number;
  done: boolean;
  maxSteps: number;
  currentStep: number;
  history: ActionLog[];
}

export interface ActionLog {
  step: number;
  action: Action;
  reward: number;
  timestamp: number;
}

export type Action =
  | { type: 'execute_task'; taskId: string }
  | { type: 'skip' }
  | { type: 'reprioritize'; taskId: string; newPriority: Priority };

export interface StepResult {
  observation: EnvironmentState;
  reward: number;
  done: boolean;
  info: string;
}

export type Difficulty = 'easy' | 'medium' | 'hard';
