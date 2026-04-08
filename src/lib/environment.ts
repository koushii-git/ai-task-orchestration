/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  Action,
  Difficulty,
  EnvironmentState,
  Priority,
  StepResult,
  Task,
  TaskStatus,
} from '../types';

const PRIORITY_WEIGHTS: Record<Priority, number> = {
  low: 1,
  medium: 2,
  high: 5,
};

const MAX_STEPS = 25;
const TOTAL_TIME = 100;

export class TaskEnvironment {
  private state: EnvironmentState;

  constructor(difficulty: Difficulty = 'easy') {
    this.state = this.reset(difficulty);
  }

  public reset(difficulty: Difficulty = 'easy'): EnvironmentState {
    const tasks = this.generateTasks(difficulty);
    this.state = {
      currentTime: 0,
      remainingTime: TOTAL_TIME,
      tasks,
      totalReward: 0,
      lastReward: 0,
      done: false,
      maxSteps: MAX_STEPS,
      currentStep: 0,
      history: [],
    };
    return this.state;
  }

  private generateTasks(difficulty: Difficulty): Task[] {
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
  }

  public step(action: Action): StepResult {
    if (this.state.done) {
      return { observation: this.state, reward: 0, done: true, info: 'Episode already finished.' };
    }

    this.state.currentStep++;
    let reward = 0;
    let info = '';

    switch (action.type) {
      case 'execute_task':
        reward = this.handleExecuteTask(action.taskId);
        info = `Executed task ${action.taskId}`;
        break;
      case 'skip':
        reward = -1; // Penalty for wasting time
        this.state.currentTime += 5;
        info = 'Skipped step';
        break;
      case 'reprioritize':
        reward = this.handleReprioritize(action.taskId, action.newPriority);
        info = `Reprioritized task ${action.taskId} to ${action.newPriority}`;
        break;
    }

    this.state.totalReward += reward;
    this.state.lastReward = reward;
    this.state.remainingTime = Math.max(0, TOTAL_TIME - this.state.currentTime);

    // Update task statuses based on deadlines
    this.state.tasks.forEach(task => {
      if (task.status === 'pending' && this.state.currentTime > task.deadline) {
        task.status = 'failed';
        this.state.totalReward -= 10; // Penalty for missed deadline
      }
    });

    // Check if done
    const allTasksDone = this.state.tasks.every(t => t.status !== 'pending');
    const timeOut = this.state.currentTime >= TOTAL_TIME;
    const stepsOut = this.state.currentStep >= this.state.maxSteps;

    if (allTasksDone || timeOut || stepsOut) {
      this.state.done = true;
    }

    this.state.history.push({
      step: this.state.currentStep,
      action,
      reward,
      timestamp: Date.now(),
    });

    return {
      observation: { ...this.state },
      reward,
      done: this.state.done,
      info,
    };
  }

  private handleExecuteTask(taskId: string): number {
    const task = this.state.tasks.find(t => t.id === taskId);
    if (!task) return -5; // Invalid task ID

    if (task.status !== 'pending') return -5; // Task already processed

    // Check dependencies
    const dependenciesMet = task.dependencies.every(depId => {
      const dep = this.state.tasks.find(t => t.id === depId);
      return dep && dep.status === 'completed';
    });

    if (!dependenciesMet) return -10; // Dependency violation

    // Execute task
    task.status = 'completed';
    task.completedAt = this.state.currentTime + task.duration;
    this.state.currentTime += task.duration;

    // Calculate reward
    let reward = 10 * PRIORITY_WEIGHTS[task.priority];
    
    // Bonus for finishing before deadline
    if (task.completedAt <= task.deadline) {
      reward += 5;
    } else {
      task.status = 'failed'; // Actually if it finishes after deadline, it's failed in some contexts, but let's say it's completed but penalized
      reward -= 20;
    }

    return reward;
  }

  private handleReprioritize(taskId: string, newPriority: Priority): number {
    const task = this.state.tasks.find(t => t.id === taskId);
    if (!task) return -5;
    if (task.status !== 'pending') return -5;

    task.priority = newPriority;
    this.state.currentTime += 2; // Small time cost for administrative action
    return 1; // Small positive for active management
  }

  public getGraderScore(): number {
    const completedTasks = this.state.tasks.filter(t => t.status === 'completed');
    const totalTasks = this.state.tasks.length;
    
    if (totalTasks === 0) return 0;

    const completionRatio = completedTasks.length / totalTasks;
    
    const onTimeCompletion = completedTasks.filter(t => t.completedAt! <= t.deadline).length / totalTasks;
    
    // Efficiency: (Optimal Time / Actual Time) - simplified
    const optimalTime = this.state.tasks.reduce((acc, t) => acc + t.duration, 0);
    const efficiency = Math.min(1, optimalTime / Math.max(1, this.state.currentTime));

    return (completionRatio * 0.4) + (onTimeCompletion * 0.4) + (efficiency * 0.2);
  }

  public getState(): EnvironmentState {
    return { ...this.state };
  }
}
