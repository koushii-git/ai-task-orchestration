/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Action, EnvironmentState, StepResult } from '../types';

export class BaselineAgent {
  private apiUrl: string;

  constructor(apiUrl: string = '') {
    this.apiUrl = apiUrl;
  }

  async reset(difficulty: string = 'easy'): Promise<EnvironmentState> {
    const response = await fetch(`${this.apiUrl}/reset`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ difficulty }),
    });
    return response.json();
  }

  async step(action: Action): Promise<StepResult> {
    const response = await fetch(`${this.apiUrl}/step`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action }),
    });
    return response.json();
  }

  async runEpisode(difficulty: string = 'easy') {
    console.log('[START] Starting episode with difficulty:', difficulty);
    let state = await this.reset(difficulty);
    let done = false;
    let totalReward = 0;

    while (!done) {
      const action = this.decideAction(state);
      console.log(`[STEP] Action: ${JSON.stringify(action)}`);
      
      const result = await this.step(action);
      state = result.observation;
      done = result.done;
      totalReward += result.reward;
      
      console.log(`[STEP] Reward: ${result.reward}, Info: ${result.info}`);
    }

    console.log('[END] Episode finished. Total Reward:', totalReward);
  }

  private decideAction(state: EnvironmentState): Action {
    // Simple heuristic: Execute the first available task with met dependencies
    const availableTask = state.tasks.find(t => {
      if (t.status !== 'pending') return false;
      return t.dependencies.every(depId => {
        const dep = state.tasks.find(task => task.id === depId);
        return dep && dep.status === 'completed';
      });
    });

    if (availableTask) {
      return { type: 'execute_task', taskId: availableTask.id };
    }

    return { type: 'skip' };
  }
}
