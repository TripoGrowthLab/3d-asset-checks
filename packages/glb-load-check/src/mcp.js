import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';
import { inspectGlb } from './index.js';

export async function serve(bytes, demo) {
  const server = new McpServer({ name: 'glb-load-check', version: '1.0.0' });
  // Compute only from the user's startup file. No tool accepts a path or a URL.
  const reports = [false, true].map(requirePbr => inspectGlb(bytes, { requirePbr }));
  server.registerTool('inspect_glb_materials', {
    title: 'Inspect GLB materials',
    description: 'Check the fixed local GLB selected when starting this server. Returns map coverage, decoder requirements and preflight errors. A demo result is not a check of your own file. Does not generate textures.',
    inputSchema: { requirePbr: z.boolean().default(true)
      .describe('Require base color, normal and metallic-roughness maps on every used material') },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
  }, async ({ requirePbr }) => {
    const report = reports[Number(requirePbr)];
    const data = { ...report, demo, materials: report.materials.slice(0, 64),
      materialCount: report.materials.length, truncated: report.materials.length > 64 };
    return { content: [{ type: 'text', text: JSON.stringify(data) }], structuredContent: data };
  });
  await server.connect(new StdioServerTransport());
}
