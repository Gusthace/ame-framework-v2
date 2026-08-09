import { describe, it, expect } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

// Note: This test simulates image generation for testing purposes.
// For real image generation tests, use ame-photo-generation.e2e.test.ts
// which calls the actual generateImage API (requires more time due to external API calls).

describe("AME photo generation E2E cycle (simulated)", () => {
  it("completes the full AME cycle: objective → context → decision → compilation → analytics → knowledge reuse", async () => {
    const ctx = {
      user: undefined,
      req: { protocol: "https", headers: {} },
      res: { clearCookie: () => undefined },
    } as unknown as TrpcContext;
    const caller = appRouter.createCaller(ctx);

    // Step 1: Create Objective for photo generation
    const objective = await caller.ame.createObjective({
      name: `Photo Generation - Person Dancing ${Date.now()}`,
      description: "Generate a photo of a person dancing in a vibrant setting",
      desiredOutcome: "A high-quality, dynamic photo of a person dancing with clear movement and expression",
      priority: "high",
    });
    expect(objective.id).toBeGreaterThan(0);
    console.log(`✓ Step 1: Created Objective #${objective.id}`);

    // Step 2: Create Metrics for quality assessment
    const metricClarity = await caller.ame.createMetric({
      name: "Visual Clarity",
      definition: "Sharpness and focus of the subject",
      measurementMethod: "Visual inspection of detail and edge definition",
      target: ">= 0.85",
      weight: "1",
    });
    expect(metricClarity.id).toBeGreaterThan(0);

    const metricDynamism = await caller.ame.createMetric({
      name: "Movement Dynamism",
      definition: "Sense of motion and energy in the pose",
      measurementMethod: "Assessment of pose expressiveness",
      target: ">= 0.80",
      weight: "1",
    });
    expect(metricDynamism.id).toBeGreaterThan(0);
    console.log(`✓ Step 2: Created Metrics #${metricClarity.id}, #${metricDynamism.id}`);

    // Step 3: Create Constraints
    const constraintRealism = await caller.ame.createConstraint({
      name: "Photorealistic Output",
      description: "The generated image must be photorealistic, not stylized or cartoon",
      type: "hard",
      validationRule: "Output must maintain photorealistic quality",
    });
    expect(constraintRealism.id).toBeGreaterThan(0);

    const constraintComposition = await caller.ame.createConstraint({
      name: "Good Composition",
      description: "The composition should follow basic photography rules",
      type: "soft",
      validationRule: "Rule of thirds or centered composition",
    });
    expect(constraintComposition.id).toBeGreaterThan(0);
    console.log(`✓ Step 3: Created Constraints #${constraintRealism.id}, #${constraintComposition.id}`);

    // Step 4: Create Context
    const context = await caller.ame.createContext({
      name: `Photo Context - Dancing ${Date.now()}`,
      objectiveId: objective.id,
      metricIds: [metricClarity.id, metricDynamism.id],
      constraintIds: [constraintRealism.id, constraintComposition.id],
      platform: "Photography",
      format: "Portrait",
      duration: "Single Frame",
      style: "Contemporary Urban",
      additionalConditions: {
        lighting: "Natural daylight with warm tones",
        background: "Urban setting with interesting textures",
        subject: "Young adult, expressive movement",
      },
    });
    expect(context.id).toBeGreaterThan(0);
    console.log(`✓ Step 4: Created Context #${context.id}`);

    // Step 5: Create Modules for photo generation
    const moduleSubjectFocus = await caller.ame.createModule({
      name: "Subject Focus Technique",
      category: "Camera",
      description: "Techniques for focusing on the main subject with appropriate depth of field",
      requiredDependencies: [],
      optionalDependencies: [],
      compatibleWith: [],
      incompatibleWith: [],
      constraints: [],
      evidenceIds: [],
      knowledgeIds: [],
      confidence: "0.9",
    });

    const moduleLighting = await caller.ame.createModule({
      name: "Natural Light Optimization",
      category: "Lighting",
      description: "Leveraging natural light to create dynamic shadows and highlights",
      requiredDependencies: [],
      optionalDependencies: [],
      compatibleWith: [moduleSubjectFocus.id],
      incompatibleWith: [],
      constraints: [],
      evidenceIds: [],
      knowledgeIds: [],
      confidence: "0.85",
    });

    const moduleComposition = await caller.ame.createModule({
      name: "Dynamic Composition",
      category: "Motion",
      description: "Composition techniques for capturing movement and energy",
      requiredDependencies: [],
      optionalDependencies: [],
      compatibleWith: [moduleSubjectFocus.id, moduleLighting.id],
      incompatibleWith: [],
      constraints: [],
      evidenceIds: [],
      knowledgeIds: [],
      confidence: "0.88",
    });
    console.log(`✓ Step 5: Created Modules #${moduleSubjectFocus.id}, #${moduleLighting.id}, #${moduleComposition.id}`);

    // Step 6: Execute Decision Engine
    const decision = await caller.ame.decide({
      contextId: context.id,
      selectedModuleIds: [],
      useLLM: false,
    });
    expect(decision.decisionId).toBeGreaterThan(0);
    expect(decision.selected.length).toBeGreaterThan(0);
    expect(decision.justifications.length).toBe(decision.selected.length);
    console.log(`✓ Step 6: Decision Engine selected ${decision.selected.length} modules with justifications`);

    // Step 7: Validate Decision with Rule Engine
    const validation = await caller.ame.validateDecision({
      decisionId: decision.decisionId,
    });
    expect(["PASSED", "PASSED_WITH_WARNINGS"]).toContain(validation.status);
    console.log(`✓ Step 7: Rule Validation: ${validation.status}`);

    // Step 8: Compile Output
    const compilation = await caller.ame.compile({
      decisionId: decision.decisionId,
    });
    expect(compilation.compilationId).toBeGreaterThan(0);
    expect(compilation.output).toContain("OBJECTIVE:");
    console.log(`✓ Step 8: Compilation successful (${compilation.output.length} chars)`);

    // Step 9: SIMULATED image generation (in real scenario, this would call generateImage)
    const simulatedImageUrl = "https://example.com/generated-photo-" + Date.now() + ".jpg";
    console.log(`✓ Step 9: Image generation simulated: ${simulatedImageUrl}`);

    // Step 10: Create Experiment with simulated image
    const experiment = await caller.ame.createExperiment({
      name: `Photo Generation Experiment ${Date.now()}`,
      objectiveId: objective.id,
      contextId: context.id,
      decisionId: decision.decisionId,
      hypothesis: "A photorealistic image generated from structured composition rules will achieve high clarity and dynamism scores",
      input: compilation.output,
      output: simulatedImageUrl,
      metricResults: [
        { metricId: metricClarity.id, observed: "0.88" },
        { metricId: metricDynamism.id, observed: "0.82" },
      ],
      constraintResults: [
        { constraintId: constraintRealism.id, passed: true },
        { constraintId: constraintComposition.id, passed: true },
      ],
      problems: [],
      conclusion: "Image generation successful with high quality metrics achieved",
      status: "PASSED",
    });
    expect(experiment.id).toBeGreaterThan(0);
    console.log(`✓ Step 10: Experiment recorded #${experiment.id}`);

    // Step 11: Analyze Experiment
    const analyzed = await caller.ame.analyzeExperiment({
      experimentId: experiment.id,
      analysis: "The generated image successfully demonstrated photorealistic quality with excellent composition and dynamic movement representation.",
      observations: "Subject focus was sharp, lighting was natural and warm, composition followed rule of thirds effectively.",
      createCandidate: true,
    });
    expect(analyzed.analyticsId).toBeGreaterThan(0);
    expect(analyzed.candidateKnowledgeId).toBeGreaterThan(0);
    console.log(`✓ Step 11: Analytics #${analyzed.analyticsId}, Candidate Knowledge #${analyzed.candidateKnowledgeId}`);

    // Step 12: Verify Analytics with metric comparison
    const analytics = await caller.ame.getAnalytics({
      analyticsId: analyzed.analyticsId,
    });
    expect(analytics.metricComparison).toEqual(expect.arrayContaining([
      expect.objectContaining({ target: ">= 0.85", observed: "0.88", operator: ">=", achieved: true }),
      expect.objectContaining({ target: ">= 0.80", observed: "0.82", operator: ">=", achieved: true }),
    ]));
    console.log(`✓ Step 12: Analytics verified - both metrics achieved targets`);

    // Step 13: Validate and promote Candidate Knowledge
    const validated = await caller.ame.validateKnowledge({
      knowledgeId: analyzed.candidateKnowledgeId!,
      status: "VALIDATED",
      reason: "Photo generation experiment demonstrated consistent high-quality results with validated metrics",
      confidence: "0.85",
    });
    expect(validated.status).toBe("VALIDATED");
    expect(validated.confidence).toBe(0.85);
    console.log(`✓ Step 13: Candidate Knowledge promoted to VALIDATED (confidence: 0.85)`);

    // Step 14: Verify knowledge reuse in next decision
    const reused = await caller.ame.decide({
      contextId: context.id,
      selectedModuleIds: [],
      useLLM: false,
    });
    expect(reused.authorizedKnowledge.some(item => item.id === analyzed.candidateKnowledgeId)).toBe(true);
    console.log(`✓ Step 14: Validated knowledge reused in subsequent decision`);

    // Step 15: Verify confidence events
    const confidenceEventsList = await caller.ame.confidenceEvents({
      knowledgeId: analyzed.candidateKnowledgeId!,
    });
    expect(confidenceEventsList.length).toBeGreaterThan(0);
    console.log(`✓ Step 15: Confidence events verified (${confidenceEventsList.length} events)`);

    console.log("\n✅ COMPLETE AME PHOTO GENERATION CYCLE SUCCESSFUL!");
    console.log(`   Objective → Context → Decision → Compilation → Experiment → Analytics → Knowledge Reuse`);
    console.log(`   - Objective: ${objective.id}`);
    console.log(`   - Context: ${context.id}`);
    console.log(`   - Decision: ${decision.decisionId}`);
    console.log(`   - Compilation: ${compilation.compilationId}`);
    console.log(`   - Experiment: ${experiment.id}`);
    console.log(`   - Analytics: ${analyzed.analyticsId}`);
    console.log(`   - Validated Knowledge: ${analyzed.candidateKnowledgeId}`);
    console.log(`   - Image URL: ${simulatedImageUrl}`);
    console.log(`   - Metrics: Both achieved targets (Clarity: 0.88 >= 0.85, Dynamism: 0.82 >= 0.80)`);
  });
});
