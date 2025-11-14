import { AgentName, GraphState } from '../types';
import { CREW_TASKS } from '../constants';
import { runOpenAI } from './openaiService';

type NodeUpdateCallback = (agentName: AgentName, output: string) => void;

/**
 * Runs the Rakeeza agentic workflow.
 * Inspired by LangGraph, this function manages a central state object
 * and executes a sequence of "nodes" (agents) that modify the state.
 *
 * @param initialState The initial state, containing student data.
 * @param onNodeStart Callback fired when an agent begins processing.
 * @param onNodeSuccess Callback fired when an agent successfully completes.
 * @param onNodeError Callback fired when an agent fails.
 * @returns The final, populated state object after the graph has run.
 */
export const runRakeezaGraph = async (
    initialState: GraphState,
    onNodeStart: (agentName: AgentName) => void,
    onNodeSuccess: NodeUpdateCallback,
    onNodeError: NodeUpdateCallback
): Promise<GraphState> => {

    let currentState = { ...initialState };
    
    const executionOrder: AgentName[] = [
        AgentName.EngagementAnalyst,
        AgentName.AcademicAnalyst,
        AgentName.CollaborationAdvisor,
        AgentName.ReportGenerator,
    ];

    for (const agentName of executionOrder) {
        onNodeStart(agentName);
        
        const task = CREW_TASKS.find(t => t.agent === agentName);
        if (!task) {
            const errorMsg = `No task definition found for agent: ${agentName}`;
            onNodeError(agentName, errorMsg);
            currentState.error = errorMsg;
            return currentState; // Halt execution
        }

        try {
            // Prepare context for prompt generation from the current state
            const context: Record<string, string> = {
                studentData: currentState.studentDataCsv,
                [AgentName.EngagementAnalyst]: currentState.engagementAnalysis || '',
                [AgentName.AcademicAnalyst]: currentState.academicAnalysis || '',
                [AgentName.CollaborationAdvisor]: currentState.recommendations || '',
            };

            const prompt = task.getPrompt(context);
            // Pass the geminiConfig from the task, if it exists
            const output = await runOpenAI(prompt, task.geminiConfig);

            if (output.startsWith('An error occurred:')) {
                throw new Error(output);
            }

            // Update state based on which agent just ran
            switch(agentName) {
                case AgentName.EngagementAnalyst:
                    currentState.engagementAnalysis = output;
                    break;
                case AgentName.AcademicAnalyst:
                    currentState.academicAnalysis = output;
                    break;
                case AgentName.CollaborationAdvisor:
                    currentState.recommendations = output;
                    break;
                case AgentName.ReportGenerator:
                    currentState.finalReport = output;
                    break;
            }

            onNodeSuccess(agentName, output);

        } catch (e) {
            const errorMessage = e instanceof Error ? e.message : 'Unknown error';
            const userFriendlyError = `فشل الوكيل في المعالجة: ${errorMessage}`;
            onNodeError(agentName, userFriendlyError);
            currentState.error = errorMessage; // Store the original error
            return currentState; // Halt execution on error
        }
    }

    return currentState;
};