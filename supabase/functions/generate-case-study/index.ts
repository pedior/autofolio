import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { workflowJson } = await req.json();
    const OPENAI_API_KEY = Deno.env.get("OPENAI_API_KEY");

    if (!OPENAI_API_KEY) {
      console.error("OPENAI_API_KEY is not configured");
      throw new Error("OPENAI_API_KEY is not configured");
    }

    if (!workflowJson) {
      return new Response(
        JSON.stringify({ error: "workflowJson is required" }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Parse the workflow JSON
    let workflow;
    try {
      workflow = typeof workflowJson === 'string' ? JSON.parse(workflowJson) : workflowJson;
    } catch {
      return new Response(
        JSON.stringify({ error: "Invalid JSON format" }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Extract workflow info
    const workflowName = workflow.name || "Workflow d'automatisation";
    const nodes = workflow.nodes || [];
    const nodeTypes = nodes.map((n: any) => n.type?.replace('n8n-nodes-base.', '') || 'unknown');
    const connections = workflow.connections || {};
    const nodeCount = nodes.length;

    // Identify integrations/services used
    const integrations = [...new Set(nodeTypes.filter((t: string) =>
      !['start', 'set', 'function', 'if', 'switch', 'merge', 'noOp'].includes(t.toLowerCase())
    ))];

    const prompt = `Tu es un expert en automatisation. Analyse ce workflow et génère une étude de cas professionnelle et complète en français.

Informations du workflow:
- Nom: ${workflowName}
- Nombre de nœuds: ${nodeCount}
- Types de nœuds: ${nodeTypes.join(', ')}
- Intégrations détectées: ${integrations.join(', ') || 'Aucune spécifique'}
- Structure des connexions: ${Object.keys(connections).length} connexions

Génère un JSON avec exactement cette structure enrichie:
{
  "title": "Titre accrocheur de l'étude de cas (max 60 caractères)",
  "description": "Résumé court de l'étude de cas (50 mots max)",
  "problem": "Description détaillée du problème métier que ce workflow résout (80-100 mots). Décris les douleurs, inefficacités et coûts avant l'automatisation.",
  "solution": "Explication de comment le workflow résout le problème (80-100 mots). Décris le fonctionnement technique de manière accessible.",
  "category": "La catégorie principale (ex: CRM, Marketing, E-commerce, RH, Finance, DevOps, Communication, Productivité)",
  "complexity": "simple|moyen|complexe",
  "benefits": ["Bénéfice concret 1", "Bénéfice concret 2", "Bénéfice concret 3", "Bénéfice concret 4"],
  "metrics": {
    "temps_economise": "ex: 10h/semaine",
    "taux_erreur": "ex: -95%",
    "productivite": "ex: +40%"
  },
  "estimatedTimeSaved": "Estimation du temps économisé (ex: 5h/semaine)",
  "targetAudience": "Type d'entreprise ciblée (ex: PME e-commerce, Startups SaaS, Agences marketing)",
  "suggestedResults": "Résultats suggérés à afficher (ex: +40% de productivité)"
}

Réponds UNIQUEMENT avec le JSON, sans markdown ni texte supplémentaire.`;

    console.log("Calling OpenAI API to generate case study...");

    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${OPENAI_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-4o",
        messages: [
          { role: "system", content: "Tu es un expert en automatisation qui génère des études de cas professionnelles. Réponds toujours en JSON valide." },
          { role: "user", content: prompt }
        ],
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("OpenAI API error:", response.status, errorText);
      throw new Error(`OpenAI API error: ${response.status}`);
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;

    if (!content) {
      throw new Error("No content in AI response");
    }

    console.log("AI response received:", content.substring(0, 200));

    // Parse the AI response
    let caseStudy;
    try {
      // Clean the response (remove potential markdown code blocks)
      const cleanContent = content.replace(/```json\n?|\n?```/g, '').trim();
      caseStudy = JSON.parse(cleanContent);
    } catch (parseError) {
      console.error("Failed to parse AI response:", parseError);
      throw new Error("Failed to parse AI response");
    }

    // Add workflow metadata
    caseStudy.workflowMetadata = {
      nodeCount,
      integrations,
      originalName: workflowName
    };

    return new Response(
      JSON.stringify(caseStudy),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error("Error in generate-case-study:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
