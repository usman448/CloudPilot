import { env } from '../config/env.js'
import { DockerExecutor } from './dockerExecutor.js'
import { SimulatedExecutor, type PipelineExecutor } from './executor.js'

/** EXECUTOR=simulated (default, demo) or EXECUTOR=docker (real builds and containers on this machine). */
export const executor: PipelineExecutor = env.EXECUTOR === 'docker' ? new DockerExecutor() : new SimulatedExecutor()
