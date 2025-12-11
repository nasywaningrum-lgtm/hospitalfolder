import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { AgentType, AgentNode } from '../types';
import { AGENT_NODES } from '../constants';

interface AgentDiagramProps {
  activeAgentId: string | null;
}

const AgentDiagram: React.FC<AgentDiagramProps> = ({ activeAgentId }) => {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current) return;

    const width = 600;
    const height = 400;
    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove(); // Clear previous

    // Create a hierarchy
    const rootData = d3.stratify<AgentNode>()
      .id(d => d.id)
      .parentId(d => d.parentId)(AGENT_NODES);

    const treeLayout = d3.tree<AgentNode>().size([width - 100, height - 100]);
    const root = treeLayout(rootData);

    // Center the tree
    const g = svg.append("g").attr("transform", "translate(50, 50)");

    // Links
    g.selectAll(".link")
      .data(root.links())
      .enter()
      .append("path")
      .attr("class", "link")
      .attr("fill", "none")
      .attr("stroke", (d) => {
        // Highlight link if the target is the active agent
        if (activeAgentId && d.target.data.id === activeAgentId) return "#22d3ee"; // Cyan-400
        return "#475569"; // Slate-600
      })
      .attr("stroke-width", (d) => {
        if (activeAgentId && d.target.data.id === activeAgentId) return 3;
        return 1;
      })
      .attr("d", d3.linkVertical()
        .x((d: any) => d.x)
        .y((d: any) => d.y) as any
      )
      .style("transition", "stroke 0.3s, stroke-width 0.3s");

    // Nodes
    const nodes = g.selectAll(".node")
      .data(root.descendants())
      .enter()
      .append("g")
      .attr("class", "node")
      .attr("transform", (d) => `translate(${d.x},${d.y})`);

    // Node Circles
    nodes.append("circle")
      .attr("r", 20)
      .attr("fill", (d) => {
        if (d.data.id === activeAgentId) return "#22d3ee";
        if (d.data.id === AgentType.COORDINATOR) return "#6366f1"; // Indigo
        return "#1e293b"; // Slate-800
      })
      .attr("stroke", "#94a3b8")
      .attr("stroke-width", 2)
      .style("transition", "fill 0.3s ease");

    // Node Icons (Simple Text for simplicity in D3 without importing icons into SVG context effectively)
    nodes.append("text")
      .attr("dy", 5)
      .attr("text-anchor", "middle")
      .style("font-family", "sans-serif")
      .style("font-size", "10px")
      .style("fill", "white")
      .style("pointer-events", "none")
      .text((d) => {
          if (d.data.id === AgentType.COORDINATOR) return "CORE";
          if (d.data.id === AgentType.PATIENT_MANAGEMENT) return "PT";
          if (d.data.id === AgentType.APPOINTMENT_SCHEDULER) return "SCH";
          if (d.data.id === AgentType.MEDICAL_RECORDS) return "REC";
          if (d.data.id === AgentType.BILLING_INSURANCE) return "BILL";
          return "?";
      });

    // Node Labels
    nodes.append("text")
      .attr("dy", -30)
      .attr("text-anchor", "middle")
      .style("font-family", "sans-serif")
      .style("font-size", "12px")
      .style("font-weight", "bold")
      .style("fill", (d) => d.data.id === activeAgentId ? "#22d3ee" : "#cbd5e1")
      .text((d) => d.data.label);
      
    // Pulse animation for active node
    if (activeAgentId) {
        const activeNode = nodes.filter(d => d.data.id === activeAgentId);
        activeNode.append("circle")
            .attr("r", 20)
            .attr("fill", "none")
            .attr("stroke", "#22d3ee")
            .attr("stroke-width", 2)
            .attr("opacity", 1)
            .transition()
            .duration(1000)
            .ease(d3.easeCubicOut)
            .attr("r", 40)
            .attr("opacity", 0)
            .on("end", function repeat() {
                d3.select(this)
                    .attr("r", 20)
                    .attr("opacity", 1)
                    .transition()
                    .duration(1000)
                    .ease(d3.easeCubicOut)
                    .attr("r", 40)
                    .attr("opacity", 0)
                    .on("end", repeat);
            });
    }

  }, [activeAgentId]);

  return (
    <div className="flex flex-col items-center justify-center p-4 bg-slate-800 rounded-xl border border-slate-700 shadow-xl w-full h-full">
      <h3 className="text-slate-300 font-semibold mb-4 text-sm uppercase tracking-wider">System Architecture Visualization</h3>
      <svg ref={svgRef} width="600" height="400" viewBox="0 0 600 400" className="w-full h-auto max-w-[600px]" />
      <div className="mt-4 text-xs text-slate-500 text-center">
        The Coordinator (Top) delegates tasks to specific Sub-Agents (Bottom) based on intent.
      </div>
    </div>
  );
};

export default AgentDiagram;
